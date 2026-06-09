const express = require("express");
const { asyncHandler } = require("../../utils/seller/async-handler");

// Import Controllers
const authController = require("../../controllers/seller/auth.controller");
const dashboardController = require("../../controllers/seller/dashboard.controller");
const storeController = require("../../controllers/seller/store.controller");
const walletController = require("../../controllers/seller/wallet.controller");
const productController = require("../../controllers/seller/product.controller");
const orderController = require("../../controllers/seller/order.controller");
const settlementController = require("../../controllers/seller/settlement.controller");
const subscriptionController = require("../../controllers/seller/subscription.controller");
const roleController = require("../../controllers/seller/role.controller");
const faqController = require("../../controllers/seller/faq.controller");
const notificationController = require("../../controllers/seller/notification.controller");
const metaController = require("../../controllers/seller/meta.controller");

const apiRouter = express.Router();

// =========================================================
// 1. Authentication & Session
// =========================================================
apiRouter.post("/public/seller/login", asyncHandler(authController.login));
apiRouter.post("/public/seller/logout", asyncHandler(authController.logout));
apiRouter.post("/public/seller/refresh", asyncHandler(authController.refresh));
apiRouter.get("/public/seller/me", asyncHandler(authController.getProfile));
apiRouter.post("/public/seller/register", asyncHandler(authController.register));
apiRouter.get("/seller/login", asyncHandler(authController.loginSeller));
apiRouter.post("/seller/logout", asyncHandler(authController.webLogout));

// =========================================================
// 2. Dashboard & Analytics
// =========================================================
apiRouter.get("/public/seller/dashboard", asyncHandler(dashboardController.index));
apiRouter.get("/public/seller/dashboard/data", asyncHandler(dashboardController.getDashboardData));
apiRouter.get("/seller/dashboard", asyncHandler(dashboardController.getDashboardView));

// =========================================================
// 3. Store Configuration
// =========================================================
apiRouter.get("/public/seller/store", asyncHandler(storeController.index));
apiRouter.put("/public/seller/store", asyncHandler(storeController.storeConfiguration));

// =========================================================
// 4. Seller Wallet & Withdrawals
// =========================================================
apiRouter.get("/public/seller/wallet", asyncHandler(walletController.index));
apiRouter.get("/public/seller/withdrawals", asyncHandler(walletController.getWithdrawalRequests));
apiRouter.post("/public/seller/withdrawals", asyncHandler(walletController.createWithdrawalRequest));
apiRouter.get("/public/seller/withdrawals/history", asyncHandler(walletController.history));
apiRouter.get("/seller/wallet", asyncHandler(walletController.getWalletView));
apiRouter.get("/seller/withdrawals", asyncHandler(walletController.getWithdrawalsView));

// =========================================================
// 5. Catalog & Product Inventory
// =========================================================
apiRouter.get("/public/seller/products", asyncHandler(productController.getProducts));
apiRouter.get("/public/seller/products/:id", asyncHandler(productController.getProductById));
apiRouter.post("/public/seller/products", asyncHandler(productController.createProduct));
apiRouter.put("/public/seller/products/:id", asyncHandler(productController.updateProduct));
apiRouter.delete("/public/seller/products/:id", asyncHandler(productController.deleteProduct));
apiRouter.put("/public/seller/products/:id/update-status", asyncHandler(productController.updateProductStatus));
apiRouter.get("/public/seller/brands", asyncHandler(metaController.getBrands));
apiRouter.get("/public/seller/attributes", asyncHandler(metaController.getAttributes));
apiRouter.post("/public/seller/attributes", asyncHandler(metaController.createAttribute));

// =========================================================
// 6. Order & Return Tracking
// =========================================================
apiRouter.get("/public/seller/orders", asyncHandler(orderController.getOrders));
apiRouter.get("/public/seller/orders/:id", asyncHandler(orderController.getOrderById));
apiRouter.put("/public/seller/orders/:id/:status", asyncHandler(orderController.updateOrderStatus));
apiRouter.get("/seller/orders", asyncHandler(orderController.getOrdersView));
apiRouter.get("/seller/orders/datatable", asyncHandler(orderController.getOrders));
apiRouter.put("/seller/orders/:id/:status", asyncHandler(orderController.updateOrderStatus));

// =========================================================
// 7. Settlements & Earnings
// =========================================================
apiRouter.get("/public/seller/commissions", asyncHandler(settlementController.getSettlements));
apiRouter.get("/public/seller/commissions/history", asyncHandler(settlementController.getSettlements));

// =========================================================
// 8. Subscriptions
// =========================================================
apiRouter.get("/public/seller/subscription-plans", asyncHandler(subscriptionController.index));
apiRouter.post("/public/seller/subscription-plans/buy", asyncHandler(subscriptionController.buy));
apiRouter.get("/public/seller/subscription-plans/current", asyncHandler(subscriptionController.current));
apiRouter.get("/public/seller/subscription-plans/history", asyncHandler(subscriptionController.history));
apiRouter.get("/seller/subscription", asyncHandler(subscriptionController.subscriptionView));

// =========================================================
// 9. Staff & Role Management
// =========================================================
apiRouter.get("/public/seller/system-users", asyncHandler(roleController.getSystemUsers));
apiRouter.post("/public/seller/system-users", asyncHandler(roleController.createSystemUser));
apiRouter.put("/public/seller/system-users/:id", asyncHandler(roleController.updateSystemUser));
apiRouter.delete("/public/seller/system-users/:id", asyncHandler(roleController.deleteSystemUser));
apiRouter.get("/public/seller/roles", asyncHandler(roleController.getRoles));
apiRouter.post("/public/seller/roles", asyncHandler(roleController.createRole));
apiRouter.get("/public/seller/permissions", asyncHandler(roleController.getPermissions));

// =========================================================
// 10. Product FAQs & Notifications
// =========================================================
apiRouter.get("/public/seller/product-faqs", asyncHandler(faqController.index));
apiRouter.put("/public/seller/product-faqs/:id/answer", asyncHandler(faqController.answerFaq));
apiRouter.get("/public/seller/notifications", asyncHandler(notificationController.getNotifications));


// =========================================================
// Frontend compatibility aliases
// =========================================================

// 2. Dashboard
apiRouter.get("/public/seller/dashboard/stats", asyncHandler(dashboardController.index));

// 3. Meta module compatibility
apiRouter.get("/public/seller/categories", asyncHandler(metaController.getCategories));
apiRouter.delete("/public/seller/categories/:id", asyncHandler(metaController.deleteCategory));
apiRouter.get("/public/seller/meta/brands", asyncHandler(metaController.getBrands));
apiRouter.get("/public/seller/meta/attributes", asyncHandler(metaController.getAttributes));
apiRouter.post("/public/seller/meta/attributes", asyncHandler(metaController.createAttribute));
apiRouter.put("/public/seller/meta/attributes/:id", asyncHandler(metaController.updateAttribute));
apiRouter.delete("/public/seller/meta/attributes/:id", asyncHandler(metaController.deleteAttribute));
apiRouter.get("/public/seller/meta/subscription-plans", asyncHandler(subscriptionController.index));
apiRouter.get("/public/seller/meta/subscriptions/active", asyncHandler(subscriptionController.current));
apiRouter.get("/public/seller/meta/subscriptions/history", asyncHandler(subscriptionController.history));
apiRouter.get("/public/seller/tax-rates", asyncHandler(metaController.getTaxRates));

// 4. Notifications
apiRouter.put("/public/seller/notifications/mark-all-read", asyncHandler(notificationController.markAllAsRead));
apiRouter.put("/public/seller/notifications/:id/mark-read", asyncHandler(notificationController.markAsRead));
apiRouter.put("/public/seller/notifications/:id/mark-unread", asyncHandler(notificationController.markAsRead));
apiRouter.delete("/public/seller/notifications/:id", asyncHandler(notificationController.deleteNotification));

// 5. Orders returns
apiRouter.get("/public/seller/order-returns", asyncHandler(orderController.getReturns));
apiRouter.put("/public/seller/orders/returns/:id", asyncHandler(orderController.updateReturnStatus));

// 6. Roles & system-users aliases
apiRouter.put("/public/seller/roles/:id/permissions", asyncHandler(roleController.updateRolePermissions));
apiRouter.get("/public/seller/roles/permissions/list", asyncHandler(roleController.getPermissions));
apiRouter.get("/public/seller/roles/system-users/list", asyncHandler(roleController.getSystemUsers));
apiRouter.get("/public/seller/roles/system-users", asyncHandler(roleController.getSystemUsers));
apiRouter.post("/public/seller/roles/system-users", asyncHandler(roleController.createSystemUser));
apiRouter.put("/public/seller/roles/system-users/:id", asyncHandler(roleController.updateSystemUser));
apiRouter.delete("/public/seller/roles/system-users/:id", asyncHandler(roleController.deleteSystemUser));

// 8. Stores compatibility
apiRouter.get("/public/seller/stores", asyncHandler(storeController.getStores));
apiRouter.get("/public/seller/stores/:id", asyncHandler(storeController.getStoreById));
apiRouter.post("/public/seller/stores/create", asyncHandler(storeController.createStore));
apiRouter.put("/public/seller/stores/:id", asyncHandler(storeController.updateStore));
apiRouter.put("/public/seller/stores/:id/configuration", asyncHandler(storeController.updateStoreConfig));

// 9. Wallet balance & withdrawals aliases
apiRouter.get("/public/seller/wallet/balance", asyncHandler(walletController.getWalletBalance));
apiRouter.get("/public/seller/wallet/withdrawals", asyncHandler(walletController.getTransactions));
apiRouter.post("/public/seller/wallet/withdrawals", asyncHandler(walletController.requestWithdrawal));

module.exports = {
  apiRouter,
};
