require("dotenv").config();

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

const env = {
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,
  mongoUri: required("MONGODB_URL"),
  clientUrl: required("CLIENT_URL"),
  baseUrl: required("BASE_URL"),

  accessTokenSecret: required("ACCESS_TOKEN_SECRET"),
  refreshTokenSecret: required("REFRESH_TOKEN_SECRET"),

  cloudinary: {
    cloudName: required("CLOUDINARY_NAME"),
    apiKey: required("CLOUDINARY_KEY"),
    apiSecret: required("CLOUDINARY_SECRET"),
  },

  // Optional in development: without them, emails are printed in the terminal.
  gmailUser: process.env.GMAIL_USER,
  // Google shows app passwords with spaces, but they are not part of the password.
  gmailAppPassword: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ""),
};

module.exports = env;
