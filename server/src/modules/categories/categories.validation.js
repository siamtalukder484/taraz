const { z } = require("zod");
const v = require("../../utils/validators");

const fields = {
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  description: z.string().trim().max(500),
  parent: v.optionalObjectId("parent category"),
  isActive: v.boolean,
};

module.exports = {
  create: z.object({
    ...fields,
    description: fields.description.optional(),
    parent: fields.parent.optional(),
    isActive: fields.isActive.optional(),
  }),

  // Every field optional. removeImage: "true" deletes the current image.
  update: z.object({
    name: fields.name.optional(),
    description: fields.description.optional(),
    parent: fields.parent.optional(),
    isActive: fields.isActive.optional(),
    removeImage: v.boolean.optional(),
  }),

  // GET /categories?level=sub&parent=<id>&search=shirt&status=all&sort=name_asc&page=1&limit=20
  list: z.object({
    search: v.search,
    level: z.enum(["all", "top", "sub"]).default("all"),
    parent: v.objectId("parent category").optional(),
    status: v.status,
    sort: z.enum(["name_asc", "name_desc", "newest", "oldest"]).default("name_asc"),
    page: v.page,
    limit: v.limit,
  }),
};
