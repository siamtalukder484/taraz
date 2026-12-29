const { z } = require("zod");
const v = require("../../utils/validators");

const MAX_IMAGES = 6;
// An empty form field means "not given", not 0.
const emptyToUndefined = (x) => (x === "" ? undefined : x);
const number = (label) =>
  z.coerce.number({ error: `${label} must be a number` }).min(0, `${label} can't be negative`).max(10_000_000);
const price = (label) => z.preprocess(emptyToUndefined, number(label));
const optionalPrice = (label) => z.preprocess(emptyToUndefined, number(label).optional());
// "" clears an optional value on update.
const clearable = (schema) => z.preprocess((x) => (x === "" || x === "null" ? null : x), schema.nullable());

const fields = {
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  description: z.string().trim().max(5000),
  price: price("Price"),
  compareAtPrice: clearable(number("Compare-at price")),
  sku: clearable(z.string().trim().max(40).regex(/^[A-Za-z0-9-_]+$/, "SKU can only have letters, numbers, - and _")),
  brand: z.string().trim().max(60),
  category: v.objectId("category"),
  subCategory: v.optionalObjectId("sub-category"),
  sizes: v.stringList(),
  colors: v.stringList(),
  isActive: v.boolean,
};

const comparePriceRule = (data) =>
  data.compareAtPrice == null || data.price === undefined || data.compareAtPrice > data.price;
const compareMessage = { message: "Compare-at price must be higher than the price", path: ["compareAtPrice"] };

const optional = Object.fromEntries(Object.entries(fields).map(([key, schema]) => [key, schema.optional()]));

module.exports = {
  MAX_IMAGES,

  // Images go in the "images" file field.
  create: z
    .object({ ...optional, name: fields.name, price: fields.price, category: fields.category })
    .refine(comparePriceRule, compareMessage),

  // removeImages: publicIds of current images to delete, e.g. "taraz/products/a,taraz/products/b"
  update: z
    .object({ ...optional, removeImages: v.stringList(z.string().trim().min(1).max(200)).optional() })
    .refine(comparePriceRule, compareMessage),

  // GET /products?search=&category=&subCategory=&brand=a,b&size=M&color=Red&minPrice=&maxPrice=&inStock=true&status=&sort=&page=&limit=
  list: z
    .object({
      search: v.search,
      category: v.objectId("category").optional(),
      subCategory: v.objectId("sub-category").optional(),
      brand: v.stringList().optional(),
      size: v.stringList().optional(),
      color: v.stringList().optional(),
      minPrice: optionalPrice("Minimum price"),
      maxPrice: optionalPrice("Maximum price"),
      inStock: v.boolean.optional(),
      status: v.status,
      sort: z.enum(["newest", "oldest", "price_asc", "price_desc", "popular", "name_asc", "name_desc"]).default("newest"),
      page: v.page,
      limit: v.limit,
    })
    .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
      message: "Minimum price can't be above maximum price",
      path: ["minPrice"],
    }),
};
