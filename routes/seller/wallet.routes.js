const express = require("express");
const {
  getWalletBalance,
  getTransactions,
  getWithdrawals,
  requestWithdrawal
} = require("../../controllers/seller/wallet.controller");

const walletRouter = express.Router();

walletRouter.get("/balance", getWalletBalance);
walletRouter.get("/transactions", getTransactions);
walletRouter.get("/withdrawals", getWithdrawals);
walletRouter.post("/withdrawals", requestWithdrawal);

module.exports = {
  walletRouter,
};
