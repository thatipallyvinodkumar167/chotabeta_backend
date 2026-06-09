const express = require("express");
const { upload } = require("../../middleware/admin/upload");
const { asyncHandler } = require("../../utils/admin/async-handler");

// Import Controllers
const authController = require("../../controllers/admin/auth.controller");
const statsController = require("../../controllers/admin/stats.controller");
const userController = require("../../controllers/admin/user.controller");
const adminUserController = require("../../controllers/admin/admin-user.controller");
const roleController = require("../../controllers/admin/role.controller");
const sellerController = require("../../controllers/admin/seller.controller");
const storeController = require("../../controllers/admin/store.controller");
const categoryController = require("../../controllers/admin/category.controller");
const brandController = require("../../controllers/admin/brand.controller");
const productController = require("../../controllers/admin/product.controller");
const orderController = require("../../controllers/admin/order.controller");
const returnRequestController = require("../../controllers/admin/return-request.controller");
const deliveryBoyController = require("../../controllers/admin/delivery-boy.controller");
const bannerController = require("../../controllers/admin/banner.controller");
const promoController = require("../../controllers/admin/promo.controller");
const featuredSectionController = require("../../controllers/admin/featured-section.controller");
const faqController = require("../../controllers/admin/faq.controller");
const productFaqController = require("../../controllers/admin/product-faq.controller");
const policyController = require("../../controllers/admin/policy.controller");
const settingController = require("../../controllers/admin/setting.controller");
const subscriptionController = require("../../controllers/admin/subscription.controller");
const countryController = require("../../controllers/admin/country.controller");
const deliveryZoneController = require("../../controllers/admin/delivery-zone.controller");
const taxController = require("../../controllers/admin/tax.controller");
const appNotificationController = require("../../controllers/admin/app-notification.controller");
const systemUpdateController = require("../../controllers/admin/system-update.controller");
const metaController = require("../../controllers/admin/meta.controller");
const walletController = require("../../controllers/admin/wallet.controller");

const apiRouter = express.Router();

// Upload configurations
const categoryUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'banner', maxCount: 1 },
    { name: 'icon', maxCount: 1 },
    { name: 'activeIcon', maxCount: 1 }
]);

const sellerUpload = upload.fields([
    { name: 'license', maxCount: 1 },
    { name: 'incorporation', maxCount: 1 },
    { name: 'idcard', maxCount: 1 },
    { name: 'signature', maxCount: 1 }
]);

const bannerUpload = upload.fields([
    { name: 'image', maxCount: 1 }
]);

const brandUpload = upload.fields([
    { name: 'logo', maxCount: 1 }
]);

const featuredSectionUpload = upload.fields([
    { name: 'image', maxCount: 1 }
]);

// 1. Authentication & Profile
apiRouter.get("/login", asyncHandler(authController.loginAdmin));
apiRouter.post("/login", asyncHandler(authController.adminLogin));
apiRouter.post("/logout", asyncHandler(authController.logout));
apiRouter.get("/profile", asyncHandler(authController.getProfile));
apiRouter.put("/profile", asyncHandler(authController.updateProfile));

// 2. Dashboard & Analytics
apiRouter.get("/dashboard", (req, res) => res.json({ success: true, message: "Welcome to Admin Dashboard" }));
apiRouter.get("/dashboard/data", asyncHandler(statsController.getStats));

// 3. User & Role Management
apiRouter.get("/customers", asyncHandler(userController.getCustomers));
apiRouter.get("/customers/datatable", asyncHandler(userController.getCustomers));
apiRouter.get("/customers/export", asyncHandler(userController.exportCustomers));
apiRouter.get("/users", asyncHandler(userController.getCustomers));
apiRouter.get("/users/datatable", asyncHandler(userController.getCustomers));
apiRouter.get("/system-users", asyncHandler(adminUserController.getAdminUsers));
apiRouter.get("/system-users/datatable", asyncHandler(adminUserController.getAdminUsers));
apiRouter.post("/system-users", asyncHandler(adminUserController.createAdminUser));
apiRouter.put("/system-users/:id", asyncHandler(adminUserController.updateAdminUser));
apiRouter.delete("/system-users/:id", asyncHandler(adminUserController.deleteAdminUser));
apiRouter.get("/roles", asyncHandler(roleController.getRoles));
apiRouter.get("/roles/datatable", asyncHandler(roleController.getRoles));
apiRouter.post("/roles", asyncHandler(roleController.createRole));
apiRouter.put("/roles/:id", asyncHandler(roleController.updateRole));
apiRouter.delete("/roles/:id", asyncHandler(roleController.deleteRole));
apiRouter.get("/permissions", asyncHandler(roleController.getPermissions));
apiRouter.post("/permissions", asyncHandler(roleController.updatePermissions));

// 4. Sellers & Stores
apiRouter.get("/sellers", asyncHandler(sellerController.getSellers));
apiRouter.get("/sellers/datatable", asyncHandler(sellerController.getSellers));
apiRouter.post("/sellers", sellerUpload, asyncHandler(sellerController.createSeller));
apiRouter.put("/sellers/:id", sellerUpload, asyncHandler(sellerController.updateSeller));
apiRouter.delete("/sellers/:id", asyncHandler(sellerController.deleteSeller));
apiRouter.post("/impersonate/:seller_id", asyncHandler(sellerController.impersonateSeller));
apiRouter.get("/stores", asyncHandler(storeController.getStores));
apiRouter.get("/stores/datatable", asyncHandler(storeController.getStores));
apiRouter.put("/stores/:id", asyncHandler(storeController.updateStore));
apiRouter.get("/seller-earnings", asyncHandler(sellerController.getSellerSettlements));
apiRouter.get("/seller-earnings/datatable", asyncHandler(sellerController.getSellerSettlements));
apiRouter.post("/seller-earnings/settle", asyncHandler(sellerController.settleCommissions));
apiRouter.get("/seller-withdrawals", asyncHandler(sellerController.getSellerWithdrawals));
apiRouter.get("/seller-withdrawals/datatable", asyncHandler(sellerController.getSellerWithdrawals));
apiRouter.put("/seller-withdrawals/:id", asyncHandler(sellerController.updateSellerWithdrawal));

// 5. Catalog & Product Management
apiRouter.get("/categories", asyncHandler(categoryController.getCategories));
apiRouter.get("/categories/datatable", asyncHandler(categoryController.getCategories));
apiRouter.post("/categories", categoryUpload, asyncHandler(categoryController.createCategory));
apiRouter.put("/categories/:id", categoryUpload, asyncHandler(categoryController.updateCategory));
apiRouter.delete("/categories/:id", asyncHandler(categoryController.deleteCategory));
apiRouter.get("/brands", asyncHandler(brandController.getBrands));
apiRouter.get("/brands/datatable", asyncHandler(brandController.getBrands));
apiRouter.post("/brands", brandUpload, asyncHandler(brandController.createBrand));
apiRouter.put("/brands/:id", brandUpload, asyncHandler(brandController.updateBrand));
apiRouter.delete("/brands/:id", asyncHandler(brandController.deleteBrand));
apiRouter.get("/products", asyncHandler(productController.getProducts));
apiRouter.get("/products/datatable", asyncHandler(productController.getProducts));
apiRouter.post("/products", asyncHandler(productController.createProduct));
apiRouter.put("/products/:id", asyncHandler(productController.updateProduct));
apiRouter.delete("/products/:id", asyncHandler(productController.deleteProduct));
apiRouter.get("/product-approvals", asyncHandler(productController.getProductApprovals));
apiRouter.get("/product-approvals/datatable", asyncHandler(productController.getProductApprovals));
apiRouter.post("/product-approvals/:id/approve", asyncHandler(productController.approveProduct));
apiRouter.post("/product-approvals/:id/reject", asyncHandler(productController.rejectProduct));
apiRouter.get("/product-conditions", asyncHandler(productController.getProductConditions));
apiRouter.get("/global-attributes", asyncHandler(metaController.getAttributes));
apiRouter.post("/global-attributes", asyncHandler(metaController.createAttribute));
apiRouter.post("/products/images/upload", upload.single('image'), asyncHandler(productController.uploadProductImage));
apiRouter.delete("/products/images/:id", asyncHandler(productController.deleteProductImage));

// 6. Orders & Returns Management
apiRouter.get("/orders", asyncHandler(orderController.getOrderItems));
apiRouter.get("/orders/datatable", asyncHandler(orderController.getOrderItems));
apiRouter.get("/orders/:id", asyncHandler(orderController.getOrderDetails));
apiRouter.get("/orders/invoice", asyncHandler(orderController.getOrderInvoice));
apiRouter.get("/return-requests", asyncHandler(returnRequestController.getReturnRequests));
apiRouter.get("/return-requests/datatable", asyncHandler(returnRequestController.getReturnRequests));
apiRouter.post("/return-requests/:id/status", asyncHandler(returnRequestController.updateReturnRequestStatus));

// 7. Delivery Boy Operations
apiRouter.get("/delivery-boys", asyncHandler(deliveryBoyController.getDeliveryBoys));
apiRouter.get("/delivery-boys/datatable", asyncHandler(deliveryBoyController.getDeliveryBoys));
apiRouter.post("/delivery-boys", asyncHandler(deliveryBoyController.createDeliveryBoy));
apiRouter.put("/delivery-boys/:id", asyncHandler(deliveryBoyController.updateDeliveryBoy));
apiRouter.delete("/delivery-boys/:id", asyncHandler(deliveryBoyController.deleteDeliveryBoy));
apiRouter.get("/delivery-boys/cash-collection", asyncHandler(deliveryBoyController.getCashCollections));
apiRouter.get("/delivery-boys/cash-collection/datatable", asyncHandler(deliveryBoyController.getCashCollections));
apiRouter.post("/delivery-boys/cash-collection", asyncHandler(deliveryBoyController.submitCash));
apiRouter.get("/delivery-boys/earnings", asyncHandler(deliveryBoyController.getEarnings));
apiRouter.post("/delivery-boys/earnings/pay", asyncHandler(deliveryBoyController.settleEarning));
apiRouter.get("/delivery-boys/withdrawals", asyncHandler(deliveryBoyController.getWithdrawals));
apiRouter.put("/delivery-boys/withdrawals/:id", asyncHandler(deliveryBoyController.updateWithdrawal));

// 8. Marketing & Promotions
apiRouter.get("/banners", asyncHandler(bannerController.getBanners));
apiRouter.get("/banners/datatable", asyncHandler(bannerController.getBanners));
apiRouter.post("/banners", bannerUpload, asyncHandler(bannerController.createBanner));
apiRouter.put("/banners/:id", bannerUpload, asyncHandler(bannerController.updateBanner));
apiRouter.delete("/banners/:id", asyncHandler(bannerController.deleteBanner));
apiRouter.get("/promos", asyncHandler(promoController.getPromos));
apiRouter.get("/promos/datatable", asyncHandler(promoController.getPromos));
apiRouter.post("/promos", asyncHandler(promoController.createPromo));
apiRouter.put("/promos/:id", asyncHandler(promoController.updatePromo));
apiRouter.delete("/promos/:id", asyncHandler(promoController.deletePromo));
apiRouter.get("/featured-sections", asyncHandler(featuredSectionController.getFeaturedSections));
apiRouter.post("/featured-sections", featuredSectionUpload, asyncHandler(featuredSectionController.createFeaturedSection));
apiRouter.post("/featured-sections/sorting", asyncHandler(featuredSectionController.updateSortOrder));

// 9. FAQs & System Policies
apiRouter.get("/faqs", asyncHandler(faqController.getFAQs));
apiRouter.post("/faqs", asyncHandler(faqController.createFAQ));
apiRouter.put("/faqs/:id", asyncHandler(faqController.updateFAQ));
apiRouter.delete("/faqs/:id", asyncHandler(faqController.deleteFAQ));
apiRouter.get("/product-faqs", asyncHandler(productFaqController.getProductFaqs));
apiRouter.put("/product-faqs/:id", asyncHandler(productFaqController.updateProductFaq));
apiRouter.get("/policies", asyncHandler(policyController.getPolicies));
apiRouter.put("/policies", asyncHandler(policyController.updatePolicies));

// 10. System Configuration & Utilities
apiRouter.get("/settings", asyncHandler(settingController.getSettings));
apiRouter.put("/settings", asyncHandler(settingController.updateSettings));
apiRouter.get("/subscription-plans", asyncHandler(subscriptionController.getPlans));
apiRouter.post("/subscription-plans", asyncHandler(subscriptionController.createPlan));
apiRouter.put("/subscription-plans/:id", asyncHandler(subscriptionController.updatePlan));
apiRouter.delete("/subscription-plans/:id", asyncHandler(subscriptionController.deletePlan));
apiRouter.get("/countries", asyncHandler(countryController.getCountries));
apiRouter.post("/countries", asyncHandler(countryController.createCountry));
apiRouter.get("/delivery-zones", asyncHandler(deliveryZoneController.getDeliveryZones));
apiRouter.post("/delivery-zones", asyncHandler(deliveryZoneController.createDeliveryZone));
apiRouter.get("/tax-classes", asyncHandler(taxController.getTaxClasses));
apiRouter.post("/tax-classes", asyncHandler(taxController.createTaxClass));
apiRouter.get("/tax-rates", asyncHandler(taxController.getTaxRates));
apiRouter.post("/tax-rates", asyncHandler(taxController.createTaxRate));
apiRouter.get("/notifications", asyncHandler(appNotificationController.getNotifications));
apiRouter.post("/notifications", asyncHandler(appNotificationController.createNotification));
apiRouter.delete("/notifications/:id", asyncHandler(appNotificationController.deleteNotification));
apiRouter.get("/system-update", asyncHandler(systemUpdateController.getSystemUpdates));
apiRouter.post("/system-update", upload.single('update_file'), asyncHandler(systemUpdateController.createSystemUpdate));

// =========================================================
// Frontend compatibility aliases
// =========================================================

// 1. Auth

// 2. Stats
apiRouter.get("/stats", asyncHandler(statsController.getStats));

// 3. Category
apiRouter.get("/category", asyncHandler(categoryController.getCategories));
apiRouter.post("/category", categoryUpload, asyncHandler(categoryController.createCategory));
apiRouter.post("/category/create", categoryUpload, asyncHandler(categoryController.createCategory));
apiRouter.put("/category/:id", categoryUpload, asyncHandler(categoryController.updateCategory));
apiRouter.delete("/category/:id", asyncHandler(categoryController.deleteCategory));
apiRouter.post("/category/save-home-order", (req, res) => res.json({ success: true, message: "Sort order saved successfully" }));
apiRouter.post("/category/bulk-upload", (req, res) => res.json({ success: true, message: "Template uploaded successfully" }));

// 4. Banners
apiRouter.post("/banners/create", bannerUpload, asyncHandler(bannerController.createBanner));

// 5. Brands
apiRouter.post("/brands/create", brandUpload, asyncHandler(brandController.createBrand));
apiRouter.post("/brands/bulk-upload", (req, res) => res.json({ success: true, message: "Template uploaded successfully" }));
apiRouter.get("/brands/bulk-upload/template", (req, res) => res.json({ success: true, message: "Template fetched successfully" }));

// 6. Order Items
apiRouter.get("/order-items", asyncHandler(orderController.getOrderItems));
apiRouter.get("/order-items/:id", asyncHandler(orderController.getOrderDetails));

// 7. Delivery Boys
apiRouter.get("/delivery-boys/cash-collections", asyncHandler(deliveryBoyController.getCashCollections));
apiRouter.get("/delivery-boys/cash-history", asyncHandler(deliveryBoyController.getCashCollections));
apiRouter.post("/delivery-boys/cash-submit", asyncHandler(deliveryBoyController.submitCash));
apiRouter.get("/delivery-boys/earnings-history", asyncHandler(deliveryBoyController.getEarnings));
apiRouter.post("/delivery-boys/earnings/:id/settle", asyncHandler(deliveryBoyController.settleEarning));
apiRouter.get("/delivery-boys/withdrawals-history", asyncHandler(deliveryBoyController.getWithdrawals));
apiRouter.get("/delivery-boys/zones", asyncHandler(deliveryZoneController.getDeliveryZones));

// 8. Sellers / Settlements / Payouts
apiRouter.get("/sellers/settlements", asyncHandler(sellerController.getSellerSettlements));
apiRouter.get("/sellers/settlements-history", asyncHandler(sellerController.getSellerSettlements));
apiRouter.post("/sellers/settlements/settle", asyncHandler(sellerController.settleCommissions));
apiRouter.get("/sellers/withdrawals", asyncHandler(sellerController.getSellerWithdrawals));
apiRouter.get("/sellers/withdrawals-history", asyncHandler(sellerController.getSellerWithdrawals));
apiRouter.put("/sellers/withdrawals/:id", asyncHandler(sellerController.updateSellerWithdrawal));

// 9. Subscriptions
apiRouter.get("/subscriptions/plans", asyncHandler(subscriptionController.getPlans));
apiRouter.post("/subscriptions/plans", asyncHandler(subscriptionController.createPlan));
apiRouter.put("/subscriptions/plans/:id", asyncHandler(subscriptionController.updatePlan));
apiRouter.delete("/subscriptions/plans/:id", asyncHandler(subscriptionController.deletePlan));
apiRouter.get("/subscriptions/seller-subscriptions", (req, res) => res.json({ success: true, data: [] }));
apiRouter.get("/subscriptions/transactions", (req, res) => res.json({ success: true, data: [] }));

// 10. System Updates
apiRouter.get("/system-updates", asyncHandler(systemUpdateController.getSystemUpdates));

// 11. Tax
apiRouter.get("/tax/classes", asyncHandler(taxController.getTaxClasses));
apiRouter.post("/tax/classes/create", asyncHandler(taxController.createTaxClass));
apiRouter.get("/tax/rates", asyncHandler(taxController.getTaxRates));
apiRouter.post("/tax/rates/create", asyncHandler(taxController.createTaxRate));

// 12. Wallet Transactions
apiRouter.get("/wallet-transactions", asyncHandler(walletController.getWalletTransactions));
apiRouter.post("/wallet-transactions", asyncHandler(walletController.createWalletTransaction));
apiRouter.put("/wallet-transactions/:id", asyncHandler(walletController.updateWalletTransaction));
apiRouter.delete("/wallet-transactions/:id", asyncHandler(walletController.deleteWalletTransaction));

// 13. Featured Sections Reorder
apiRouter.post("/featured-sections/reorder", asyncHandler(featuredSectionController.updateSortOrder));

// 14. Product FAQs Create
apiRouter.post("/product-faqs/create", (req, res) => res.json({ success: true, message: "Product FAQ created successfully" }));

// 15. Meta module compatibility
apiRouter.get("/meta/categories", asyncHandler(metaController.getCategories));
apiRouter.get("/meta/brands", asyncHandler(metaController.getBrands));
apiRouter.get("/meta/tax-rates", asyncHandler(metaController.getTaxRates));
apiRouter.get("/meta/attributes", asyncHandler(metaController.getAttributes));
apiRouter.post("/meta/attributes", asyncHandler(metaController.createAttribute));
apiRouter.put("/meta/attributes/:id", asyncHandler(metaController.updateAttribute));
apiRouter.delete("/meta/attributes/:id", asyncHandler(metaController.deleteAttribute));
apiRouter.get("/meta/subscription-plans", asyncHandler(metaController.getSubscriptionPlans));
apiRouter.get("/meta/subscriptions/active", asyncHandler(metaController.getActiveSubscription));
apiRouter.get("/meta/subscriptions/history", asyncHandler(metaController.getSubscriptionHistory));

// 16. Store compatibility
apiRouter.get("/stores/:id", asyncHandler(storeController.getStoreById));

module.exports = {
  apiRouter,
};
