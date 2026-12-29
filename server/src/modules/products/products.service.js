const mongoose = require("mongoose");
const Product = require("./products.model");
const Category = require("../categories/categories.model");
const inventoryService = require("../inventory/inventory.service");
const { MAX_QUANTITY } = require("../cart/cart.validation");
const ApiError = require("../../utils/ApiError");
const { MAX_IMAGES } = require("./products.validation");
const { uploadImages, deleteImages } = require("../../services/cloudinary.service");
const { uniqueSlug, escapeRegex } = require("../../utils/slugify");
const { paginate, pageInfo } = require("../../utils/pagination");

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { soldCount: -1, createdAt: -1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
};

const POPULATE = [
  { path: "category", select: "name slug isActive" },
  { path: "subCategory", select: "name slug isActive" },
];

const notFound = () => new ApiError(404, "Product not found");

// Case-insensitive exact match for each value, e.g. size "m" finds "M".
const anyOf = (values) => ({ $in: values.map((value) => new RegExp(`^${escapeRegex(value)}$`, "i")) });

// Adds what shoppers may know about stock: whether it can be bought, and per variant
// how many one order can have (never the exact stock above that).
const withStock = async (products) => {
  const variants = await inventoryService.getVariants(products);
  return products.map((product) => {
    const own = variants.get(String(product._id));
    return {
      ...product.toJSON(),
      inStock: inventoryService.totalOf(own) > 0,
      variants: own.map(({ size, color, stock }) => ({ size, color, available: Math.min(stock, MAX_QUANTITY) })),
    };
  });
};
const presentOne = async (product) => (await withStock([await product.populate(POPULATE)]))[0];

// category must be top-level; subCategory (optional) must belong to it.
const checkCategories = async (categoryId, subCategoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(400, "Category not found");
  if (category.parent) throw new ApiError(400, "Choose a top-level category, then its sub-category");

  if (subCategoryId) {
    const sub = await Category.findById(subCategoryId);
    if (!sub || String(sub.parent) !== String(category._id)) {
      throw new ApiError(400, "This sub-category doesn't belong to the chosen category");
    }
  }
};

const list = async (query, { staff }) => {
  const { search, category, subCategory, brand, size, color, minPrice, maxPrice, inStock, status, sort, page, limit } = query;
  const filter = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { sku: pattern }, { brand: pattern }];
  }
  if (category) filter.category = category;
  if (subCategory) filter.subCategory = subCategory;
  if (brand?.length) filter.brand = anyOf(brand);
  if (size?.length) filter.sizes = anyOf(size);
  if (color?.length) filter.colors = anyOf(color);
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = { ...(minPrice !== undefined && { $gte: minPrice }), ...(maxPrice !== undefined && { $lte: maxPrice }) };
  }

  if (inStock) filter._id = { $in: await inventoryService.inStockProductIds() };

  // Guests only see active products in active categories.
  const shownStatus = staff ? status : "active";
  if (shownStatus !== "all") filter.isActive = shownStatus === "active";
  if (!staff) {
    const hidden = await Category.find({ isActive: false }).distinct("_id");
    if (hidden.length) {
      filter.category = { ...(category ? { $eq: category } : {}), $nin: hidden };
      filter.subCategory = { ...(subCategory ? { $eq: subCategory } : {}), $nin: hidden };
    }
  }

  const { skip } = paginate({ page, limit });
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ ...SORTS[sort], _id: 1 })
      .collation({ locale: "en", strength: 2 })
      .skip(skip)
      .limit(limit)
      .populate(POPULATE),
    Product.countDocuments(filter),
  ]);

  return { products: await withStock(products), pagination: pageInfo({ page, limit }, total) };
};

// Values staff can pick from in the list filters.
const filterOptions = async ({ staff }) => {
  const match = staff ? {} : { isActive: true };
  const [brands, sizes, colors, prices] = await Promise.all([
    Product.distinct("brand", { ...match, brand: { $ne: "" } }),
    Product.distinct("sizes", match),
    Product.distinct("colors", match),
    Product.aggregate([{ $match: match }, { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }]),
  ]);
  const sort = (list) => list.sort((a, b) => a.localeCompare(b));
  return {
    brands: sort(brands),
    sizes: sort(sizes),
    colors: sort(colors),
    price: { min: prices[0]?.min ?? 0, max: prices[0]?.max ?? 0 },
  };
};

const getOne = async (idOrSlug, { staff }) => {
  const filter = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  if (!staff) filter.isActive = true;

  const product = await Product.findOne(filter).populate(POPULATE);
  if (!product) throw notFound();
  if (!staff && (product.category?.isActive === false || product.subCategory?.isActive === false)) throw notFound();
  return presentOne(product);
};

const create = async (data, files = []) => {
  if (!files.length) throw new ApiError(400, "Add at least one image");
  if (files.length > MAX_IMAGES) throw new ApiError(400, `A product can have up to ${MAX_IMAGES} images`);
  await checkCategories(data.category, data.subCategory);

  const images = await uploadImages(files, "products");
  try {
    const product = await Product.create({ ...data, slug: await uniqueSlug(Product, data.name), images });
    await inventoryService.syncVariants(product);
    return presentOne(product);
  } catch (error) {
    await deleteImages(images.map((image) => image.publicId));
    throw error;
  }
};

const update = async (id, data, files = []) => {
  const product = await Product.findById(id);
  if (!product) throw notFound();

  const { removeImages = [], ...changes } = data;

  // Compare-at price is checked against the final price, which may not be in this request.
  const price = changes.price ?? product.price;
  const compareAtPrice = changes.compareAtPrice !== undefined ? changes.compareAtPrice : product.compareAtPrice;
  if (compareAtPrice != null && compareAtPrice <= price) {
    throw new ApiError(400, "Validation failed", [
      { field: "compareAtPrice", message: "Compare-at price must be higher than the price" },
    ]);
  }

  if (changes.category !== undefined || changes.subCategory !== undefined) {
    const category = changes.category ?? product.category;
    // Changing the category clears a sub-category that isn't part of this request.
    const subCategory = changes.subCategory !== undefined
      ? changes.subCategory
      : String(category) === String(product.category) ? product.subCategory : null;
    await checkCategories(category, subCategory);
    changes.category = category;
    changes.subCategory = subCategory;
  }

  const removing = product.images.filter((image) => removeImages.includes(image.publicId));
  const kept = product.images.filter((image) => !removeImages.includes(image.publicId));
  if (kept.length + files.length === 0) throw new ApiError(400, "A product needs at least one image");
  if (kept.length + files.length > MAX_IMAGES) {
    throw new ApiError(400, `A product can have up to ${MAX_IMAGES} images`);
  }

  const added = await uploadImages(files, "products");
  try {
    if (changes.name && changes.name !== product.name) product.slug = await uniqueSlug(Product, changes.name, product._id);
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined) continue;
      // null clears the value; for sku the field is removed so the unique index ignores it.
      product.set(key, key === "sku" && value === null ? undefined : value);
    }
    product.images = [...kept, ...added];
    await product.save();
  } catch (error) {
    await deleteImages(added.map((image) => image.publicId));
    throw error;
  }

  await deleteImages(removing.map((image) => image.publicId));
  if (changes.sizes || changes.colors) await inventoryService.syncVariants(product);
  return presentOne(product);
};

const remove = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw notFound();
  await inventoryService.removeProduct(product._id);
  await deleteImages(product.images.map((image) => image.publicId));
};

module.exports = { list, filterOptions, getOne, create, update, remove };
