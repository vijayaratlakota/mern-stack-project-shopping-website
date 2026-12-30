require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./src/config/db");
const User = require("./src/models/user.model");

async function run() {
  await connectDB();

  await User.deleteMany({ email: "test@test.com" });

  const user = await User.create({
    name: "Test Person",
    email: "TEST@test.com",
    password: "secret123",
  });

  console.log("email          :", user.email);
  console.log("role           :", user.role);
  console.log("saved password :", user.password);
  console.log(
    "correct pw ok? :",
    await bcrypt.compare("secret123", user.password),
  );
  console.log(
    "wrong pw ok?   :",
    await bcrypt.compare("wrongpass", user.password),
  );

  await mongoose.connection.close();
}

run();
