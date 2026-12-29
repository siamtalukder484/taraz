const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("./orders.model");
const Address = require("../addresses/addresses.model");
const Product = require("../products/products.model");
const cartService = require("../cart/cart.service");
const inventoryService = require("../inventory/inventory.service");
const shippingService = require("../shipping/shipping.service");
const emails = require("./orders.emails");
const ApiError = require("../../utils/ApiError");
const { escapeRegex } = require("../../utils/slugify");
const { paginate, pageInfo } = require("../../utils/pagination");
const { CUSTOMER_CAN_CANCEL, nextStatuses } = require("./orders.status");

const notFound = () => new ApiError(404, "Order not found");
const money = (amount) => Math.round(amount * 100) / 100;

// No 0/O or 1/I/L, so it can be read out on the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newOrderNumber = () =>
  `TZ-${Array.from({ length: 8 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join("")}`;

// ---------- What each side sees ----------

const forCustomer = (order) => {
  const { checkoutId, __v, user, history, ...rest } = order.toObject();
  return {
    ...rest,
    history: history.map(({ status, at }) => ({ status, at })),
    canCancel: CUSTOMER_CAN_CANCEL.includes(order.status),
  };
};

const CUSTOMER_FIELDS = { path: "user", select: "name email" };
const forAdmin = async (order) => {
  await order.populate([CUSTOMER_FIELDS, { path: "history.by", select: "name" }]);
  const { checkoutId, __v, user, ...rest } = order.toObject();
  return { ...rest, customer: user, nextStatuses: nextStatuses(order) };
};

// ---------- Checkout ----------

const changeSoldCount = (items, direction, session) =>
  Product.bulkWrite(
    items.map((item) => ({
      updateOne: { filter: { _id: item.product }, update: { $inc: { soldCount: direction * item.quantity } } },
    })),
    { session }
  );

// Everything happens in one transaction: stock goes down, the order is saved and the
// cart is emptied, or nothing changes at all. MongoDB runs it again if two customers
// buy the same item at the same moment.
const placeOrder = async (user, { addressId, note, checkoutId, expectedTotal }) => {
  const sameCheckout = { user: user._id, checkoutId };
  let order;
  let isNew;

  const run = async (session) => {
    isNew = false;
    order = await Order.findOne(sameCheckout).session(session);
    if (order) return; // sent twice, e.g. a double click or a lost answer

    const address = await Address.findOne({ _id: addressId, user: user._id }).session(session);
    if (!address) throw new ApiError(400, "Choose a delivery address");

    const cart = await cartService.getCart({ user: user._id }, session);
    if (!cart.items.length) throw new ApiError(400, "Your cart is empty");
    const problem = cart.items.find((item) => !item.available || item.quantity > item.maxQuantity);
    if (problem) {
      const name = problem.product?.name ?? "An item";
      throw new ApiError(409, problem.available
        ? `Only ${problem.maxQuantity} of ${name} left. Change the quantity in your cart.`
        : `${name} is no longer available. Remove it from your cart to continue.`);
    }

    const deliveryCharge = shippingService.chargeFor(address.district);
    const total = money(cart.subtotal + deliveryCharge);
    if (Math.abs(total - expectedTotal) > 0.001) {
      throw new ApiError(409, "Your cart or a price has changed. Check the new total, then place the order again.");
    }

    for (const item of cart.items) {
      const taken = await inventoryService.takeStock(
        { product: item.product._id, size: item.size, color: item.color, quantity: item.quantity },
        session
      );
      if (!taken) throw new ApiError(409, `${item.product.name} just sold out. Check your cart.`);
    }

    // Cash on delivery needs no payment first, so the order is confirmed at once.
    const status = "confirmed";
    const { name, phone, fullAddress, district } = address;
    [order] = await Order.create(
      [
        {
          ...sameCheckout,
          orderNumber: newOrderNumber(),
          items: cart.items.map((item) => ({
            product: item.product._id,
            name: item.product.name,
            slug: item.product.slug,
            sku: item.product.sku,
            image: item.product.image?.url,
            size: item.size,
            color: item.color,
            price: item.product.price,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
          address: { name, phone, fullAddress, district },
          note,
          subtotal: cart.subtotal,
          deliveryCharge,
          total,
          status,
          history: [{ status, by: user._id }],
        },
      ],
      { session }
    );
    await changeSoldCount(order.items, 1, session);
    await cartService.clearCart({ user: user._id }, session);
    isNew = true;
  };

  try {
    await mongoose.connection.transaction(run);
  } catch (error) {
    // The same checkout arrived twice at once, and the other one was saved first.
    if (error.code !== 11000) throw error;
    order = await Order.findOne(sameCheckout);
    if (!order) throw error;
    isNew = false;
  }

  if (isNew) emails.orderPlaced(user, order);
  return { order: forCustomer(order), isNew };
};

// ---------- Reading ----------

const findOrder = async (filter) => {
  const order = mongoose.isValidObjectId(filter._id) ? await Order.findOne(filter) : null;
  if (!order) throw notFound();
  return order;
};

const findPage = async (filter, { page, limit }) => {
  const { skip } = paginate({ page, limit });
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).populate(CUSTOMER_FIELDS),
    Order.countDocuments(filter),
  ]);
  return { orders, pagination: pageInfo({ page, limit }, total) };
};

const myOrders = async (userId, query) => {
  const { orders, pagination } = await findPage({ user: userId }, query);
  return { orders: orders.map(forCustomer), pagination };
};

// Admins see every order; anyone else only their own.
const getOne = async (user, id) =>
  user.role === "admin" ? forAdmin(await findOrder({ _id: id })) : forCustomer(await findOrder({ _id: id, user: user._id }));

const list = async ({ search, status, page, limit }) => {
  const filter = {};
  if (status !== "all") filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ orderNumber: pattern }, { "address.name": pattern }, { "address.phone": pattern }];
  }
  const { orders, pagination } = await findPage(filter, { page, limit });
  return {
    orders: orders.map((order) => ({
      _id: order._id,
      orderNumber: order.orderNumber,
      customer: order.user,
      address: order.address,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      total: order.total,
      status: order.status,
      payment: order.payment,
      createdAt: order.createdAt,
    })),
    pagination,
  };
};

// ---------- Changing the status ----------

// Moves the order on, with everything that belongs to the new status. Only succeeds
// when the order still has the status we looked at, so nothing is done twice.
const moveTo = async (order, status, userId) => {
  const set = { status };
  if (status === "delivered") Object.assign(set, { "payment.status": "paid", "payment.paidAt": new Date() }); // cash received
  if (status === "refunded") set["payment.status"] = "refunded";

  let updated;
  await mongoose.connection.transaction(async (session) => {
    updated = await Order.findOneAndUpdate(
      { _id: order._id, status: order.status },
      { $set: set, $push: { history: { status, at: new Date(), by: userId } } },
      { returnDocument: "after", session }
    );
    if (!updated) throw new ApiError(409, "This order was just changed. Reload the page and try again.");
    // Cancelled items never left, so they go back on sale. Returned items may be
    // damaged: staff check them and add them in the Stock page.
    if (status === "cancelled") {
      for (const item of updated.items) await inventoryService.returnStock(item, session);
    }
    if (status === "cancelled" || status === "returned") await changeSoldCount(updated.items, -1, session);
  });

  await updated.populate(CUSTOMER_FIELDS);
  emails.statusChanged(updated.user, updated);
  return updated;
};

const cancelOwn = async (user, id) => {
  const order = await findOrder({ _id: id, user: user._id });
  if (!CUSTOMER_CAN_CANCEL.includes(order.status)) {
    throw new ApiError(409, "This order can't be cancelled any more");
  }
  return forCustomer(await moveTo(order, "cancelled", user._id));
};

const updateStatus = async (admin, id, status) => {
  const order = await findOrder({ _id: id });
  if (!nextStatuses(order).includes(status)) {
    throw new ApiError(409, `An order that is ${order.status.replaceAll("_", " ")} can't become ${status.replaceAll("_", " ")}`);
  }
  return forAdmin(await moveTo(order, status, admin._id));
};

module.exports = { placeOrder, myOrders, getOne, list, cancelOwn, updateStatus };
