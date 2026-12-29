const { z } = require("zod");
const v = require("../../utils/validators");

const option = z.string().trim().max(40).default("");

module.exports = {
  // Only the variants to change need to be sent.
  setStock: z.object({
    variants: z
      .array(
        z.object({
          size: option,
          color: option,
          stock: z
            .number({ error: "Stock must be a number" })
            .int("Stock must be a whole number")
            .min(0, "Stock can't be negative")
            .max(1_000_000, "Stock is too large"),
        })
      )
      .min(1, "Nothing to change")
      .max(900),
  }),

  // GET /inventory?search=&status=low&page=1&limit=20
  list: z.object({
    search: v.search,
    status: z.enum(["all", "in", "low", "out"]).default("all"),
    page: v.page,
    limit: v.limit,
  }),
};
