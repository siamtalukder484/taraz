const { z } = require("zod");
const { DISTRICTS } = require("../shipping/shipping.service");

// Accepts 01712-345678, +880 1712 345678 and so on, and stores 01712345678.
const phone = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, "").replace(/^(\+?88)(?=01)/, "").replace(/^\+?880(?=1)/, "0"))
  .pipe(z.string().regex(/^01[3-9]\d{8}$/, "Enter a Bangladeshi mobile number, e.g. 01712345678"));

const fields = {
  name: z.string().trim().min(2, "Enter the receiver's name").max(80),
  phone,
  fullAddress: z.string().trim().min(10, "Enter the house, road and area").max(300),
  district: z.enum(DISTRICTS, { error: "Choose a district" }),
  isDefault: z.boolean().optional(),
};

module.exports = {
  create: z.object(fields),
  update: z.object(fields).partial(),
};
