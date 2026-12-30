const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// one application object — this is "the server"
const app = express();

// let the React app on port 5173 call this API on port 5000
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// turn an incoming JSON body into req.body
app.use(express.json());

// turn the Cookie header into req.cookies
app.use(cookieParser());

// the only route so far: proof of life
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "mern-ecommerce-api",
    time: new Date().toISOString(),
  });
});

module.exports = app;
