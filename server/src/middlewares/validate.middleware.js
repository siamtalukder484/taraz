const ApiError = require("../utils/ApiError");

// Checks req.body against a Zod schema. Unknown fields (like "role") are removed.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new ApiError(400, "Validation failed", errors);
  }
  req.body = result.data;
  next();
};

module.exports = validate;
