const { z } = require("zod");
const User = require("./users.model");

const role = z.enum(User.ROLES, { error: `Role must be one of: ${User.ROLES.join(", ")}` });

module.exports = {
  // GET /users?role=moderator,admin&search=ali&page=1&limit=20
  listUsers: z.object({
    role: z
      .string()
      .optional()
      .transform((value) => (value ? value.split(",").map((r) => r.trim()) : []))
      .pipe(z.array(role)),
    search: z.string().trim().max(100).optional().default(""),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};
