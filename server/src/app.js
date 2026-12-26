const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middlewares/error.middleware");

const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(env.baseUrl, routes);
app.get('/', (req, res)=>{
    res.json({ success: true, message: "App root route" });
})

// Keep these last: unknown routes first, then the error handler.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
