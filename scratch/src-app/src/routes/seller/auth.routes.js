const express = require("express");
const { login, getProfile } = require("../../controllers/seller/auth.controller");

const authRouter = express.Router();

authRouter.post("/login", login);
authRouter.get("/profile", getProfile);

module.exports = {
  authRouter,
};
