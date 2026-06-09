const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const endpoints = {
  "seller_api_endpoints": [
    {
      "module": "1. Authentication & Session",
      "endpoints": [
        { "method": "POST", "url": "/api/seller/login", "description": "Sanctum Authentication Token (SellerAuthApiController@login)" },
        { "method": "POST", "url": "/api/seller/logout", "description": "Revoke Access Tokens (SellerAuthApiController@logout)" },
        { "method": "POST", "url": "/api/seller/refresh", "description": "Refresh Access Token (SellerAuthApiController@refresh)" },
        { "method": "GET", "url": "/api/seller/me", "description": "Retrieve Authenticated Vendor Profile (SellerAuthApiController@me)" },
        { "method": "POST", "url": "/api/seller/register", "description": "Register Vendor Account (SellerAuthApiController@register)" },
        { "method": "GET", "url": "/seller/login", "description": "Show Seller Web Login (AuthController@loginSeller)" },
        { "method": "POST", "url": "/seller/logout", "description": "Logout Seller Web Session (AuthController@logout)" }
      ]
    },
    {
      "module": "2. Dashboard & Analytics",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/dashboard", "description": "Dashboard Numerical Summaries (SellerDashboardApiController@index)" },
        { "method": "GET", "url": "/api/seller/dashboard/data", "description": "Fetch dashboard graphs data (SellerDashboardApiController@getDashboardData)" },
        { "method": "GET", "url": "/seller/dashboard", "description": "View Web Seller Dashboard (DashboardController@index)" }
      ]
    },
    {
      "module": "3. Store Configuration",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/store", "description": "Fetch Store Configurations (SellerStoreApiController@index)" },
        { "method": "PUT", "url": "/api/seller/store", "description": "Update Store metadata & Coordinates (SellerStoreApiController@storeConfiguration)" }
      ]
    },
    {
      "module": "4. Seller Wallet & Withdrawals",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/wallet", "description": "Current Wallet Balance & ledger (SellerWalletApiController@index)" },
        { "method": "GET", "url": "/api/seller/withdrawals", "description": "View Bank Payout requests (SellerWithdrawalApiController@getWithdrawalRequests)" },
        { "method": "POST", "url": "/api/seller/withdrawals", "description": "Submit Payout request (SellerWithdrawalApiController@createWithdrawalRequest)" },
        { "method": "GET", "url": "/api/seller/withdrawals/history", "description": "Completed bank transfers (SellerWithdrawalApiController@history)" },
        { "method": "GET", "url": "/seller/wallet", "description": "Wallet details panel (WalletController@index)" },
        { "method": "GET", "url": "/seller/withdrawals", "description": "Withdrawals submission page (WithdrawalController@index)" }
      ]
    },
    {
      "module": "5. Catalog & Product Inventory",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/products", "description": "List Seller Products (SellerProductApiController@index)" },
        { "method": "GET", "url": "/api/seller/products/{id}", "description": "View Product attributes & specs (SellerProductApiController@show)" },
        { "method": "POST", "url": "/api/seller/products", "description": "Add new Product listing (SellerProductApiController@store)" },
        { "method": "PUT", "url": "/api/seller/products/{id}", "description": "Edit Product details (SellerProductApiController@update)" },
        { "method": "DELETE", "url": "/api/seller/products/{id}", "description": "Delete Product listing (SellerProductApiController@destroy)" },
        { "method": "PUT", "url": "/api/seller/products/{id}/status", "description": "Toggle Product visibility status (SellerProductApiController@updateStatus)" },
        { "method": "GET", "url": "/api/seller/brands", "description": "Fetch active global brands list (SellerBrandApiController@index)" },
        { "method": "GET", "url": "/api/seller/attributes", "description": "Retrieve Variant Attributes list (SellerAttributeApiController@index)" },
        { "method": "POST", "url": "/api/seller/attributes", "description": "Create Custom Attribute type (SellerAttributeApiController@store)" }
      ]
    },
    {
      "module": "6. Order & Return Tracking",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/orders", "description": "API orders listing (SellerOrderApiController@index)" },
        { "method": "GET", "url": "/api/seller/orders/{id}", "description": "Fetch Order Details breakdown (SellerOrderApiController@show)" },
        { "method": "PUT", "url": "/api/seller/orders/{id}/status", "description": "Update Order item state (SellerOrderApiController@updateStatus)" },
        { "method": "GET", "url": "/seller/orders", "description": "Orders Listing Web View (OrderController@index)" },
        { "method": "GET", "url": "/seller/orders/datatable", "description": "Fetch Orders DataTable (OrderController@getOrders)" }
      ]
    },
    {
      "module": "7. Settlements & Earnings",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/earnings", "description": "Earnings summary & settlement history (SellerEarningApiController@index)" }
      ]
    },
    {
      "module": "8. Subscriptions",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/subscription-plans", "description": "Premium Billing Packages (SubscriptionPlanApiController@index)" },
        { "method": "POST", "url": "/api/seller/subscription-plans/buy", "description": "Buy subscription plan (SubscriptionPlanApiController@buy)" },
        { "method": "GET", "url": "/api/seller/subscription-plans/current", "description": "Current plan & remaining limits (SubscriptionPlanApiController@current)" },
        { "method": "GET", "url": "/api/seller/subscription-plans/history", "description": "Past billing invoices (SubscriptionPlanApiController@history)" },
        { "method": "GET", "url": "/seller/subscription", "description": "Subscriptions Web Board (SubscriptionPlanController@index)" }
      ]
    },
    {
      "module": "9. Staff & Role Management",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/system-users", "description": "Store staff list (SellerSystemUserApiController@index)" },
        { "method": "POST", "url": "/api/seller/system-users", "description": "Create Store Manager Account (SellerSystemUserApiController@store)" },
        { "method": "PUT", "url": "/api/seller/system-users/{id}", "description": "Edit Staff account details (SellerSystemUserApiController@update)" },
        { "method": "DELETE", "url": "/api/seller/system-users/{id}", "description": "Delete Staff account (SellerSystemUserApiController@destroy)" },
        { "method": "GET", "url": "/api/seller/roles", "description": "Store role types (SellerRoleApiController@index)" },
        { "method": "POST", "url": "/api/seller/roles", "description": "Save Role & Map permissions (SellerRoleApiController@store)" },
        { "method": "GET", "url": "/api/seller/permissions", "description": "Available seller permissions checklist (SellerPermissionApiController@index)" }
      ]
    },
    {
      "module": "10. Product FAQs & Notifications",
      "endpoints": [
        { "method": "GET", "url": "/api/seller/product-faqs", "description": "List Product Q&As (SellerProductFaqApiController@index)" },
        { "method": "PUT", "url": "/api/seller/product-faqs/{id}/answer", "description": "Reply to customer Q&A (SellerProductFaqApiController@answerFaq)" },
        { "method": "GET", "url": "/api/seller/notifications", "description": "Notifications history log (SellerNotificationApiController@index)" }
      ]
    }
  ]
};

const doc = new PDFDocument({ margin: 50 });
const pdfPath = path.join(__dirname, '..', 'seller_api_endpoints.pdf');
doc.pipe(fs.createWriteStream(pdfPath));

// Title Page / Header
doc.fontSize(24).fillColor('#2e7d32').text('ChotaBeta Seller Panel', { align: 'center' });
doc.fontSize(16).fillColor('#333333').text('API Endpoints & Controllers Reference Manual', { align: 'center' });
doc.moveDown(1.5);

doc.fontSize(10).fillColor('#666666').text('Below is the complete developer reference manual of RESTful API endpoints and web controllers available in the Seller Panel backend.', { align: 'center' });
doc.moveDown(2);

endpoints.seller_api_endpoints.forEach(mod => {
    doc.fontSize(14).fillColor('#1b5e20').text(`>> ${mod.module}`, { underline: true });
    doc.moveDown(0.5);

    mod.endpoints.forEach(ep => {
        doc.fontSize(11).fillColor('#c62828').text(`[${ep.method}] `, { continued: true });
        doc.fillColor('#1565c0').text(`${ep.url} `, { continued: true });
        doc.fillColor('#333333').text(`- ${ep.description}`);
    });

    doc.moveDown(1.5);
});

doc.addPage();
doc.fontSize(16).fillColor('#333333').text('JSON Configuration Schema', { align: 'center' });
doc.moveDown();
doc.fontSize(9).fillColor('#2e7d32').text(JSON.stringify(endpoints, null, 4), {
    width: 500,
    align: 'left'
});

doc.end();

console.log('Seller API PDF manual successfully generated at: ' + pdfPath);
