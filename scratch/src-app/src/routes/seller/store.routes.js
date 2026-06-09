const express = require("express");
const {
  getStores,
  getStoreById,
  createStore,
  updateStore,
  toggleStoreStatus,
  updateStoreConfig,
  deleteStore
} = require("../../controllers/seller/store.controller");

const storeRouter = express.Router();
const { upload } = require("../../middleware/admin/upload");

const uploadFields = upload.fields([
  { name: "logo", maxCount: 1 },
  { name: "banner", maxCount: 1 }
]);

storeRouter.get("/", getStores);
storeRouter.post("/", uploadFields, createStore);
storeRouter.get("/:id", getStoreById);
storeRouter.put("/:id", uploadFields, updateStore);
storeRouter.put("/:id/status", toggleStoreStatus);
storeRouter.put("/:id/config", updateStoreConfig);
storeRouter.delete("/:id", deleteStore);

module.exports = {
  storeRouter,
};
