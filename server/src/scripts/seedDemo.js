// Demo products for testing the store. They use the categories that already exist, and
// every SKU starts with "DEMO-", which is how they are found again.
//   npm run seed:demo           adds the ones that are missing
//   npm run seed:demo -- remove deletes them, with their images and stock
// Pictures come from dummyjson.com (free test data) and are uploaded to your Cloudinary.
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Category = require("../modules/categories/categories.model");
const Product = require("../modules/products/products.model");
const productsService = require("../modules/products/products.service");
const inventoryService = require("../modules/inventory/inventory.service");
const { create: productSchema } = require("../modules/products/products.validation");

const SKU_PREFIX = "DEMO-";
const IMAGES_EACH = 3;

// image: product id on dummyjson.com. in: category slug, then sub-category slug.
// stock: one number for every variant, or a function of (color, size).
const PRODUCTS = [
  { image: 123, name: "iPhone 13 Pro", in: ["phones", "iphone"], brand: "Apple", price: 98500, was: 112000, colors: ["Graphite", "Gold"], sizes: ["128 GB", "256 GB"], stock: 12, sold: 41, about: "Network\t5G\nDisplay\t6.1 inches | 120Hz OLED\nChipset\tApple A15 Bionic\nCamera\t12 MP wide | 12 MP ultrawide | 12 MP telephoto" },
  { image: 124, name: "iPhone X", in: ["phones", "iphone"], brand: "Apple", price: 34500, colors: ["Silver", "Space Gray"], sizes: ["64 GB", "256 GB"], stock: (c, s) => (s === "256 GB" ? 0 : 6), sold: 18, about: "Network\t4G\nDisplay\t5.8 inches OLED\nChipset\tApple A11 Bionic" },
  { image: 121, name: "iPhone 5s", in: ["phones", "iphone"], brand: "Apple", price: 7900, stock: 0, about: "A small phone for calls and messages." },
  { image: 131, name: "Samsung Galaxy S7", in: ["phones", "samsung"], brand: "Samsung", price: 13900, colors: ["Black", "Gold"], stock: 3, about: "Network\t4G\nDisplay\t5.1 inches AMOLED" },
  { image: 132, name: "Samsung Galaxy S8", in: ["phones", "samsung"], brand: "Samsung", price: 17500, was: 21000, colors: ["Black", "Blue"], stock: 15, sold: 9, about: "Network\t4G\nDisplay\t5.8 inches AMOLED" },
  { image: 133, name: "Samsung Galaxy S10", in: ["phones", "samsung"], brand: "Samsung", price: 26900, colors: ["White"], stock: 1, sold: 27, about: "Network\t4G\nDisplay\t6.1 inches AMOLED" },
  { image: 128, name: "Realme C35", in: ["phones"], brand: "Realme", price: 16499, colors: ["Black", "Green"], sizes: ["4/64", "4/128"], stock: 20, about: "Battery\t5000 mAh\nDisplay\t6.6 inches" },

  { image: 83, name: "Blue and Black Check Shirt", in: ["man"], brand: "Demo Wear", price: 1290, was: 1650, sizes: ["S", "M", "L", "XL"], stock: (c, s) => ({ S: 0, M: 4 })[s] ?? 18, sold: 33, about: "Cotton check shirt with long sleeves.\nMachine wash cold." },
  { image: 85, name: "Plaid Shirt", in: ["man"], brand: "Demo Wear", price: 1190, sizes: ["M", "L", "XL"], stock: 25, about: "Soft plaid shirt with a chest pocket." },
  { image: 86, name: "Short Sleeve Shirt", in: ["man"], brand: "Demo Wear", price: 890, sizes: ["M", "L"], stock: 10, about: "A light shirt for hot days." },
  { image: 90, name: "Puma Future Rider Trainers", in: ["man"], brand: "Puma", price: 7450, was: 8990, sizes: ["40", "41", "42", "43"], stock: (c, s) => (s === "43" ? 0 : 5), sold: 14, about: "Light running shoes with a rubber sole." },
  { image: 88, name: "Nike Air Jordan 1 High Red and Black Basketball Shoes", in: ["man"], brand: "Nike", price: 14990, sizes: ["41", "42", "44"], stock: 8, about: "High-top shoes in red and black leather." },

  { image: 177, name: "Black Evening Gown", in: ["women"], brand: "Demo Wear", price: 5490, sizes: ["S", "M", "L"], stock: 7, sold: 11, about: "Full-length gown.\nDry clean only." },
  { image: 180, name: "Pea Green Dress", in: ["women"], brand: "Demo Wear", price: 2790, was: 3400, sizes: ["S", "M"], stock: 2, about: "Knee-length dress with short sleeves." },
  { image: 173, name: "Leather Handbag", in: ["women"], brand: "Heshe", price: 6200, stock: 9, about: "Leather bag with a zip and an inside pocket." },
  { image: 175, name: "White Backpack", in: ["women"], price: 2350, stock: 30, about: "Faux leather backpack for everyday use." },

  { image: 51, name: "Blender", in: ["home-appliance"], brand: "Demo Home", price: 3850, was: 4500, stock: 16, sold: 22, about: "Power\t500 W\nJar\t1.5 litres" },
  { image: 56, name: "Electric Stove", in: ["home-appliance"], brand: "Demo Home", price: 2990, stock: 5, about: "Power\t1500 W\nControl\tDial" },
  { image: 66, name: "Microwave Oven", in: ["home-appliance"], brand: "Demo Home", price: 11500, stock: 4, about: "Capacity\t20 litres\nPower\t700 W" },
  { image: 52, name: "Carbon Steel Wok", in: ["home-appliance"], price: 1450, stock: 40, about: "Works on gas and electric stoves." },
];

const skuOf = (item) => `${SKU_PREFIX}${item.image}`;

const download = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res;
};

const addOne = async (item, categoryIds) => {
  const [category, subCategory] = item.in.map((slug) => categoryIds.get(slug));
  if (!category) return `skipped, there is no category "${item.in[0]}"`;

  const { images } = await (await download(`https://dummyjson.com/products/${item.image}?select=images`)).json();
  const files = await Promise.all(
    images.slice(0, IMAGES_EACH).map(async (url) => ({ buffer: Buffer.from(await (await download(url)).arrayBuffer()) }))
  );

  // The same checks and steps as creating a product in the dashboard.
  const data = productSchema.parse({
    name: item.name,
    description: item.about,
    price: item.price,
    ...(item.was && { compareAtPrice: item.was }),
    sku: skuOf(item),
    brand: item.brand ?? "",
    category,
    ...(subCategory && { subCategory }),
    sizes: item.sizes ?? [],
    colors: item.colors ?? [],
  });
  const product = await productsService.create(data, files);

  const stockOf = typeof item.stock === "function" ? item.stock : () => item.stock;
  await inventoryService.setStock(product._id, {
    variants: product.variants.map(({ size, color }) => ({ size, color, stock: stockOf(color, size) })),
  });
  if (item.sold) await Product.updateOne({ _id: product._id }, { soldCount: item.sold });
  return "added";
};

const add = async () => {
  const categories = await Category.find().select("slug");
  const categoryIds = new Map(categories.map((c) => [c.slug, String(c._id)]));
  const existing = new Set(await Product.distinct("sku", { sku: new RegExp(`^${SKU_PREFIX}`) }));

  for (const item of PRODUCTS) {
    const result = existing.has(skuOf(item)) ? "already there" : await addOne(item, categoryIds);
    console.log(`${item.name}: ${result}`);
  }
};

const remove = async () => {
  const products = await Product.find({ sku: new RegExp(`^${SKU_PREFIX}`) }).select("name");
  for (const { _id, name } of products) {
    await productsService.remove(_id);
    console.log(`${name}: removed`);
  }
  console.log(`${products.length} demo products removed.`);
};

const run = async () => {
  const action = process.argv[2];
  if (action && action !== "remove") throw new Error(`Unknown option "${action}". Use "remove" or nothing.`);
  await connectDB();
  await (action === "remove" ? remove() : add());
};

run()
  .catch((error) => {
    console.error("Demo products failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
