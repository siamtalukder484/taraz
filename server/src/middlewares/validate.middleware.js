const ApiError = require("../utils/ApiError");

// Checks req.body (or req.query) against a Zod schema. Unknown fields (like "role") are removed.
// e.g. validate(schemas.register) or validate(schemas.listUsers, "query")
const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new ApiError(400, "Validation failed", errors);
  }
  // Express 5 makes req.query a read-only getter, so replace the property itself.
  Object.defineProperty(req, source, { value: result.data, writable: true, configurable: true });
  next();
};

module.exports = validate;
