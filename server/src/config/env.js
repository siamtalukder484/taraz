require("dotenv").config();

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: required("MONGODB_URL"),
  clientUrl: required("CLIENT_URL"),
  baseUrl: required("BASE_URL")
};

module.exports = env;
