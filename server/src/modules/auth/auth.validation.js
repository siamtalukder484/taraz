const { z } = require("zod");

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));
const code = z.string().regex(/^\d{6}$/, "Code must be 6 digits");
const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  // bcrypt ignores everything after 72 bytes
  .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long");

module.exports = {
  register: z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email,
    password: newPassword,
  }),
  login: z.object({ email, password: z.string().min(1, "Password is required") }),
  emailOnly: z.object({ email }),
  verifyEmail: z.object({ email, code }),
  resetPassword: z.object({ email, code, password: newPassword }),
};
