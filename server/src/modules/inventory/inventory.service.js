const mongoose = require("mongoose");
const Inventory = require("./inventory.model");
const Product = require("../products/products.model");
const ApiError = require("../../utils/ApiError");
const { escapeRegex } = require("../../utils/slugify");
const { paginate, pageInfo } = require("../../utils/pagination");

// At or below this, a variant counts as low.
const LOW_STOCK = 5;

const PRODUCT_FIELDS = "name slug sku images sizes colors isActive";

const keyOf = ({ size, color }) => JSON.stringify([size, color]);

// Every size + color combination the product is sold in.
const variantsOf = (product) => {
  const sizes = product.sizes.length ? product.sizes : [""];
  const colors = product.colors.length ? product.colors : [""];
  return colors.flatMap((color) => sizes.map((size) => ({ size, color })));
};

// ---------- Reading ----------

// Map of product id -> [{ size, color, stock }] with every variant. A variant nobody
// has entered stock for has 0, so it can't be sold by accident.
const getVariants = async (products, session = null) => {
  const rows = products.length
    ? await Inventory.find({ product: { $in: products.map((product) => product._id) } })
        .session(session)
        .lean()
    : [];
  const stock = new Map(rows.map((row) => [`${row.product}${keyOf(row)}`, row.stock]));
  return new Map(
    products.map((product) => [
      String(product._id),
      variantsOf(product).map((variant) => ({ ...variant, stock: stock.get(`${product._id}${keyOf(variant)}`) ?? 0 })),
    ])
  );
};

const getStock = async ({ product, size, color }) => {
  const row = await Inventory.findOne({ product, size, color }).lean();
  return row?.stock ?? 0;
};

const totalOf = (variants) => variants.reduce((sum, variant) => sum + variant.stock, 0);

const inStockProductIds = () => Inventory.distinct("product", { stock: { $gt: 0 } });

const lowStockProductIds = async () => {
  const rows = await Inventory.aggregate([
    { $group: { _id: "$product", total: { $sum: "$stock" }, least: { $min: "$stock" } } },
    { $match: { total: { $gt: 0 }, least: { $lte: LOW_STOCK } } },
  ]);
  return rows.map((row) => row._id);
};

const present = (product, variants) => ({
  product: {
    _id: product._id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    image: product.images[0] ?? null,
    isActive: product.isActive,
  },
  total: totalOf(variants),
  variants,
});

// For the dashboard: products with their stock. "low" means some variant is running
// out while the product can still be bought; "out" means nothing is left.
const list = async ({ search, status, page, limit }) => {
  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { sku: pattern }, { brand: pattern }];
  }
  if (status === "in") filter._id = { $in: await inStockProductIds() };
  if (status === "out") filter._id = { $nin: await inStockProductIds() };
  if (status === "low") filter._id = { $in: await lowStockProductIds() };

  const { skip } = paginate({ page, limit });
  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(PRODUCT_FIELDS)
      .sort({ name: 1, _id: 1 })
      .collation({ locale: "en", strength: 2 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);
  const variants = await getVariants(products);
  return {
    items: products.map((product) => present(product, variants.get(String(product._id)))),
    pagination: pageInfo({ page, limit }, total),
  };
};

const findProduct = async (id) => {
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id).select(PRODUCT_FIELDS) : null;
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

const getOne = async (productId) => {
  const product = await findProduct(productId);
  return present(product, (await getVariants([product])).get(String(product._id)));
};

// ---------- Changing ----------

// Gives every variant a row (starting at 0) and deletes rows of variants that are no
// longer sold. Existing numbers stay. Call after a product's sizes or colors change.
const syncVariants = async (product) => {
  const variants = variantsOf(product);
  await Inventory.bulkWrite(
    variants.map((variant) => ({
      updateOne: {
        filter: { product: product._id, ...variant },
        update: { $setOnInsert: { stock: 0 } },
        upsert: true,
      },
    })),
    { ordered: false }
  );
  await Inventory.deleteMany({ product: product._id, $nor: variants });
};

const setStock = async (productId, { variants }) => {
  const product = await findProduct(productId);
  const known = new Set(variantsOf(product).map(keyOf));
  const errors = variants
    .map((variant, i) => ({ field: `variants.${i}`, message: "This size and color isn't sold for this product", variant }))
    .filter(({ variant }) => !known.has(keyOf(variant)))
    .map(({ field, message }) => ({ field, message }));
  if (errors.length) throw new ApiError(400, "Some sizes or colors have changed. Reload the page and try again.", errors);

  await syncVariants(product);
  await Inventory.bulkWrite(
    variants.map(({ size, color, stock }) => ({
      updateOne: { filter: { product: product._id, size, color }, update: { $set: { stock } }, upsert: true },
    }))
  );
  return getOne(productId);
};

// For orders. Checking and lowering is one step, so two customers can't both get the
// last one. Returns false when there isn't enough.
const takeStock = async ({ product, size, color, quantity }, session) => {
  const { modifiedCount } = await Inventory.updateOne(
    { product, size, color, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { session }
  );
  return modifiedCount === 1;
};

// Does nothing when the size, color or product is no longer sold.
const returnStock = ({ product, size, color, quantity }, session) =>
  Inventory.updateOne({ product, size, color }, { $inc: { stock: quantity } }, { session });

const removeProduct = (productId) => Inventory.deleteMany({ product: productId });

module.exports = {
  LOW_STOCK,
  getVariants,
  getStock,
  totalOf,
  inStockProductIds,
  list,
  getOne,
  syncVariants,
  setStock,
  takeStock,
  returnStock,
  removeProduct,
};
