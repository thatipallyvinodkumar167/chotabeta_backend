const express = require("express");
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getBrands,
  getAttributes,
  createAttribute,
  updateAttribute,
  deleteAttribute,
  getTaxRates,
  getSubscriptionPlans,
  getActiveSubscription,
  getSubscriptionHistory
} = require("../../controllers/seller/meta.controller");

const metaRouter = express.Router();

metaRouter.get("/categories", getCategories);
metaRouter.post("/categories", createCategory);
metaRouter.put("/categories/:id", updateCategory);
metaRouter.delete("/categories/:id", deleteCategory);
metaRouter.get("/brands", getBrands);
metaRouter.get("/attributes", getAttributes);
metaRouter.post("/attributes", createAttribute);
metaRouter.put("/attributes/:id", updateAttribute);
metaRouter.delete("/attributes/:id", deleteAttribute);
metaRouter.get("/tax-rates", getTaxRates);
metaRouter.get("/subscription-plans", getSubscriptionPlans);
metaRouter.get("/subscriptions/active", getActiveSubscription);
metaRouter.get("/subscriptions/history", getSubscriptionHistory);

module.exports = {
  metaRouter,
};
