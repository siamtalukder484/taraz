// Turns page/limit into skip, and builds the pagination block sent with list responses.
const paginate = ({ page, limit }) => ({ skip: (page - 1) * limit, limit });

const pageInfo = ({ page, limit }, total) => ({
  page,
  limit,
  total,
  pages: Math.max(1, Math.ceil(total / limit)),
});

module.exports = { paginate, pageInfo };
