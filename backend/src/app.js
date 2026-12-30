const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes"); // ← NEW

// one application object — this is "the server"
const app = express();

// let the React app on 5173 call this API on 5000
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

// routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes); // ← NEW

// proof of life
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "mern-ecommerce-api",
    time: new Date().toISOString(),
  });
});

module.exports = app;
