const mongoose = require("mongoose");
const Address = require("./addresses.model");
const ApiError = require("../../utils/ApiError");

const MAX_ADDRESSES = 10;

// Every query includes the user, so someone else's address is simply "not found".
const findOwn = async (userId, id) => {
  const address = mongoose.isValidObjectId(id) ? await Address.findOne({ _id: id, user: userId }) : null;
  if (!address) throw new ApiError(404, "Address not found");
  return address;
};

const list = (userId) => Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });

const makeOnlyDefault = (address) =>
  Address.updateMany({ user: address.user, _id: { $ne: address._id }, isDefault: true }, { isDefault: false });

const create = async (userId, data) => {
  const count = await Address.countDocuments({ user: userId });
  if (count >= MAX_ADDRESSES) throw new ApiError(400, `You can save up to ${MAX_ADDRESSES} addresses`);
  const address = await Address.create({ ...data, user: userId, isDefault: count === 0 || Boolean(data.isDefault) });
  if (address.isDefault) await makeOnlyDefault(address);
  return address;
};

const update = async (userId, id, { isDefault, ...changes }) => {
  const address = await findOwn(userId, id);
  address.set(changes);
  // The default moves by choosing another address, so there is always one.
  if (isDefault) address.isDefault = true;
  await address.save();
  if (isDefault) await makeOnlyDefault(address);
  return address;
};

const remove = async (userId, id) => {
  const address = await findOwn(userId, id);
  await address.deleteOne();
  if (address.isDefault) {
    await Address.findOneAndUpdate({ user: userId }, { isDefault: true }, { sort: { createdAt: -1 } });
  }
};

module.exports = { list, create, update, remove };
