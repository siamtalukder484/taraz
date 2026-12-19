// Every successful response has the same shape: { success, message, data }
const sendResponse = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, message, data });

module.exports = sendResponse;
