const { z } = require("zod");
const v = require("../../utils/validators");
const { STATUSES } = require("./orders.status");

module.exports = {
  checkout: z.object({
    addressId: v.objectId("address"),
    note: z.string().trim().max(500).default(""),
    // Random, made by the checkout page for each order.
    checkoutId: z.string().regex(/^[A-Za-z0-9-]{16,64}$/, "Invalid checkout"),
    // The total the customer saw. Only compared with the real one, never used as a price.
    expectedTotal: z.number().min(0),
  }),
  myOrders: z.object({ page: v.page, limit: v.limit }),
  updateStatus: z.object({ status: z.enum(STATUSES, { error: "Unknown status" }) }),
  // GET /orders?status=confirmed&search=TZ-7K2M&page=1&limit=20
  list: z.object({ search: v.search, status: z.enum(["all", ...STATUSES]).default("all"), page: v.page, limit: v.limit }),
};
