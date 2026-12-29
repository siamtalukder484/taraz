const sendEmail = require("../../services/email.service");

const taka = (amount) => `Tk ${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const UPDATES = {
  shipped: "is on its way to you.",
  out_for_delivery: "is out for delivery today. Please keep the money ready if you haven't paid.",
  delivered: "was delivered. Thank you for shopping with Taraz.",
  cancelled: "was cancelled.",
  returned: "was returned to us.",
  refunded: "was refunded.",
};

const summary = (order) => {
  const lines = order.items.map((item) => {
    const options = [item.color, item.size].filter(Boolean).join(", ");
    return `${item.quantity} x ${item.name}${options ? ` (${options})` : ""}: ${taka(item.lineTotal)}`;
  });
  return [
    ...lines,
    "",
    `Subtotal: ${taka(order.subtotal)}`,
    `Delivery: ${taka(order.deliveryCharge)}`,
    `Total: ${taka(order.total)} (cash on delivery)`,
    "",
    "Deliver to:",
    `${order.address.name}, ${order.address.phone}`,
    `${order.address.fullAddress}, ${order.address.district}`,
  ].join("\n");
};

// Sent without waiting: a mail problem must not fail an order that is already saved.
const send = (message) => {
  sendEmail(message).catch((error) => console.error("Could not send order email:", error.message));
};

const orderPlaced = (user, order) =>
  send({
    to: user.email,
    subject: `Order ${order.orderNumber} confirmed`,
    text: `Hi ${user.name},\n\nThank you for your order.\n\n${summary(order)}`,
  });

const statusChanged = (user, order) => {
  if (!user || !UPDATES[order.status]) return;
  send({
    to: user.email,
    subject: `Order ${order.orderNumber}: ${order.status.replaceAll("_", " ")}`,
    text: `Hi ${user.name},\n\nYour order ${order.orderNumber} ${UPDATES[order.status]}\n\n${summary(order)}`,
  });
};

module.exports = { orderPlaced, statusChanged };
