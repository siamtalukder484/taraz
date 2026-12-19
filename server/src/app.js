const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const routes = require("./routes");

const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.use(env.baseUrl, routes);

module.exports = app;
