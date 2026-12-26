// "Men's T-Shirts & Polos" -> "mens-t-shirts-polos"
const slugify = (text) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";

// Adds -2, -3, ... until no other document in the model uses the slug.
const uniqueSlug = async (Model, text, excludeId) => {
  const base = slugify(text);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const filter = { slug };
    if (excludeId) filter._id = { $ne: excludeId };
    if (!(await Model.exists(filter))) return slug;
  }
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = { slugify, uniqueSlug, escapeRegex };
