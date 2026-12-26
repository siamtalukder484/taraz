const mongoose = require("mongoose");
const Category = require("./categories.model");
const Product = require("../products/products.model");
const ApiError = require("../../utils/ApiError");
const { uploadImage, deleteImages } = require("../../services/cloudinary.service");
const { uniqueSlug, escapeRegex } = require("../../utils/slugify");
const { paginate, pageInfo } = require("../../utils/pagination");

const SORTS = {
  name_asc: { name: 1 },
  name_desc: { name: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
};

const notFound = () => new ApiError(404, "Category not found");

// The parent must exist and be top-level, so there are never more than two levels.
const checkParent = async (parentId) => {
  const parent = await Category.findById(parentId);
  if (!parent) throw new ApiError(400, "Parent category not found");
  if (parent.parent) throw new ApiError(400, "A sub-category can't have its own sub-categories");
  return parent;
};

const nameTaken = (name, parent, excludeId) =>
  Category.exists({ name, parent: parent ?? null, ...(excludeId && { _id: { $ne: excludeId } }) })
    .collation({ locale: "en", strength: 2 });

// Adds subCategoryCount and productCount to each category on the page.
const withCounts = async (categories) => {
  const ids = categories.map((c) => c._id);
  const [subs, topProducts, subProducts] = await Promise.all([
    Category.aggregate([{ $match: { parent: { $in: ids } } }, { $group: { _id: "$parent", n: { $sum: 1 } } }]),
    Product.aggregate([{ $match: { category: { $in: ids } } }, { $group: { _id: "$category", n: { $sum: 1 } } }]),
    Product.aggregate([{ $match: { subCategory: { $in: ids } } }, { $group: { _id: "$subCategory", n: { $sum: 1 } } }]),
  ]);
  const count = (rows) => Object.fromEntries(rows.map((r) => [String(r._id), r.n]));
  const [subCount, topCount, subProductCount] = [count(subs), count(topProducts), count(subProducts)];

  return categories.map((c) => {
    const id = String(c._id);
    return {
      ...c.toJSON(),
      subCategoryCount: c.parent ? 0 : subCount[id] || 0,
      productCount: c.parent ? subProductCount[id] || 0 : topCount[id] || 0,
    };
  });
};

const list = async (query, { staff }) => {
  const { search, level, parent, status, sort, page, limit } = query;
  const filter = {};

  if (level === "top") filter.parent = null;
  if (level === "sub") filter.parent = { $ne: null };
  if (parent) filter.parent = parent;
  if (search) filter.name = new RegExp(escapeRegex(search), "i");
  // Guests only ever see active categories.
  const shownStatus = staff ? status : "active";
  if (shownStatus !== "all") filter.isActive = shownStatus === "active";

  const { skip } = paginate({ page, limit });
  const [categories, total] = await Promise.all([
    Category.find(filter)
      .sort({ ...SORTS[sort], _id: 1 })
      .collation({ locale: "en", strength: 2 })
      .skip(skip)
      .limit(limit)
      .populate("parent", "name slug isActive"),
    Category.countDocuments(filter),
  ]);

  return { categories: await withCounts(categories), pagination: pageInfo({ page, limit }, total) };
};

// By id or slug. Includes the active sub-categories of a top-level category.
const getOne = async (idOrSlug, { staff }) => {
  const filter = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  if (!staff) filter.isActive = true;

  const category = await Category.findOne(filter).populate("parent", "name slug isActive");
  if (!category) throw notFound();

  const subFilter = { parent: category._id, ...(!staff && { isActive: true }) };
  const subCategories = category.parent ? [] : await Category.find(subFilter).sort({ name: 1 });
  const [withCount] = await withCounts([category]);
  return { ...withCount, subCategories };
};

const create = async (data, file) => {
  if (data.parent) await checkParent(data.parent);
  if (await nameTaken(data.name, data.parent)) {
    throw new ApiError(409, "A category with this name already exists here");
  }

  const image = file ? await uploadImage(file, "categories") : null;
  try {
    const category = await Category.create({
      ...data,
      parent: data.parent || null,
      slug: await uniqueSlug(Category, data.name),
      image,
    });
    return category.populate("parent", "name slug isActive");
  } catch (error) {
    if (image) await deleteImages([image.publicId]);
    throw error;
  }
};

const update = async (id, data, file) => {
  const category = await Category.findById(id);
  if (!category) throw notFound();

  // A category stays top-level or sub-category for life; a sub-category may move
  // to another parent, and its products move with it.
  const parentChanged = data.parent !== undefined && String(data.parent) !== String(category.parent);
  if (parentChanged) {
    if (!category.parent || !data.parent) {
      throw new ApiError(400, "A category can't switch between top-level and sub-category");
    }
    await checkParent(data.parent);
  }

  const name = data.name ?? category.name;
  const parent = data.parent ?? category.parent;
  if ((data.name || parentChanged) && (await nameTaken(name, parent, category._id))) {
    throw new ApiError(409, "A category with this name already exists here");
  }

  const oldImage = category.image;
  const newImage = file ? await uploadImage(file, "categories") : null;

  try {
    if (data.name && data.name !== category.name) category.slug = await uniqueSlug(Category, data.name, category._id);
    for (const key of ["name", "description", "isActive"]) {
      if (data[key] !== undefined) category[key] = data[key];
    }
    if (parentChanged) category.parent = data.parent;
    if (newImage) category.image = newImage;
    else if (data.removeImage) category.image = null;

    await category.save();
  } catch (error) {
    if (newImage) await deleteImages([newImage.publicId]);
    throw error;
  }

  if (parentChanged) await Product.updateMany({ subCategory: category._id }, { category: category.parent });
  if (oldImage && (newImage || data.removeImage)) await deleteImages([oldImage.publicId]);

  return category.populate("parent", "name slug isActive");
};

const remove = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw notFound();

  const [subCount, productCount] = await Promise.all([
    Category.countDocuments({ parent: category._id }),
    Product.countDocuments({ $or: [{ category: category._id }, { subCategory: category._id }] }),
  ]);
  if (subCount) {
    throw new ApiError(409, `This category has ${subCount} sub-categor${subCount === 1 ? "y" : "ies"}. Delete or move them first.`);
  }
  if (productCount) {
    throw new ApiError(409, `${productCount} product${productCount === 1 ? " uses" : "s use"} this category. Move or delete them first.`);
  }

  await category.deleteOne();
  if (category.image) await deleteImages([category.image.publicId]);
};

module.exports = { list, getOne, create, update, remove };
