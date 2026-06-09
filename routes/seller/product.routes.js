const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProductStatus,
  updateProduct,
  deleteProduct,
  getProductFaqs,
  addProductFaq,
  updateProductFaq,
  deleteProductFaq
} = require("../../controllers/seller/product.controller");

const productRouter = express.Router();

productRouter.get("/", getProducts);
productRouter.post("/", createProduct);
productRouter.get("/:id", getProductById);
productRouter.put("/:id", updateProduct);
productRouter.delete("/:id", deleteProduct);
productRouter.put("/:id/update-status", updateProductStatus);

// Product FAQs
productRouter.get("/:id/faqs", getProductFaqs);
productRouter.post("/:id/faqs", addProductFaq);
productRouter.put("/faqs/:faqId", updateProductFaq);
productRouter.delete("/faqs/:faqId", deleteProductFaq);

module.exports = {
  productRouter,
};
