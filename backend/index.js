require("dotenv").config(); // unchanged — must stay first

const app = require("./src/app"); // unchanged
const connectDB = require("./src/config/db"); // NEW — the function from 4.1

const PORT = process.env.PORT || 5000; // unchanged

// NEW — a function so we can use await. await is illegal at the top level here.
async function start() {
  await connectDB(); // wait for the database FIRST

  app.listen(PORT, () => {
    // only then open the port
    console.log("");
    console.log("  API is running");
    console.log("  http://localhost:" + PORT + "/api/health");
    console.log("");
  });
}

start(); // nothing runs until this line calls it
