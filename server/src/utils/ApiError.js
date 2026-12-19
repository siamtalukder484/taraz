// An error we expect and want to show to the client, e.g. new ApiError(404, "Product not found")
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

module.exports = ApiError;
