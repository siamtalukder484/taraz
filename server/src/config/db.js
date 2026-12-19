const dns = require("dns");
const mongoose = require("mongoose");
const env = require("./env");

// On some Windows PCs Node can't read the system DNS servers and falls back to
// 127.0.0.1, which breaks mongodb+srv:// (Atlas) lookups with ECONNREFUSED.
const fixWindowsDns = () => {
  const servers = dns.getServers();
  if (process.platform === "win32" && servers.length === 1 && servers[0] === "127.0.0.1") {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
};

const connectDB = async () => {
  fixWindowsDns();
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log("MongoDB connected");
};

module.exports = connectDB;
