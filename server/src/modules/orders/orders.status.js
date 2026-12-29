// The normal path of an order. Staff can skip steps, but never go back.
const FLOW = ["pending", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"];
const STATUSES = [...FLOW, "cancelled", "returned", "refunded"];

// Until packing starts, the customer can cancel. Until it leaves, staff can.
const CUSTOMER_CAN_CANCEL = ["pending", "confirmed"];
const STAFF_CAN_CANCEL = ["pending", "confirmed", "processing", "packed"];
const CAN_RETURN = ["shipped", "out_for_delivery", "delivered"];

const nextStatuses = (order) => {
  const step = FLOW.indexOf(order.status);
  const next = step === -1 ? [] : FLOW.slice(step + 1);
  if (STAFF_CAN_CANCEL.includes(order.status)) next.push("cancelled");
  if (CAN_RETURN.includes(order.status)) next.push("returned");
  // Money can only be given back when it was received.
  if (order.status === "returned" && order.payment.status === "paid") next.push("refunded");
  return next;
};

module.exports = { STATUSES, CUSTOMER_CAN_CANCEL, nextStatuses };
