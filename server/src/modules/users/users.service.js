const User = require("./users.model");
const { paginate, pageInfo } = require("../../utils/pagination");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listUsers = async ({ role, search, page, limit }) => {
  const filter = {};
  if (role.length) filter.role = { $in: role };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const { skip } = paginate({ page, limit });
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, pagination: pageInfo({ page, limit }, total) };
};

// Number of users per role, for the dashboard overview.
const countByRole = async () => {
  const rows = await User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(User.ROLES.map((role) => [role, 0]));
  for (const row of rows) counts[row._id] = row.count;
  return { ...counts, total: rows.reduce((sum, row) => sum + row.count, 0) };
};

module.exports = { listUsers, countByRole };
