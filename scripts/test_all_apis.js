/**
 * ============================================================
 *  ChotaBeta — Full API Tester (Local)
 *  Admin  → http://localhost:5000
 *  Seller → http://localhost:5008
 * ============================================================
 *  Run: node test_all_apis.js
 * ============================================================
 */

const http = require("http");

// ──────────────────────────────────────────
// CONFIG
// ──────────────────────────────────────────
const ADMIN_BASE  = "http://localhost:5000";
const SELLER_BASE = "http://localhost:5008";

// Admin credentials (seeded in server.js)
const ADMIN_EMAIL    = "experts@chotabeta.com";
const ADMIN_PASSWORD = "Bharath@1985";

// Seller credentials — update to a real seller in your DB
const SELLER_EMAIL    = "soorifood.cb@gmail.com";
const SELLER_PASSWORD = "123456";

// ──────────────────────────────────────────
// COLOURS
// ──────────────────────────────────────────
const GREEN  = "\x1b[32m";
const RED    = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN   = "\x1b[36m";
const BOLD   = "\x1b[1m";
const RESET  = "\x1b[0m";

// ──────────────────────────────────────────
// HTTP HELPER
// ──────────────────────────────────────────
function request(method, url, body = null, token = null) {
  return new Promise((resolve) => {
    const parsed   = new URL(url);
    const bodyStr  = body ? JSON.stringify(body) : null;
    const headers  = { "Content-Type": "application/json" };
    if (token)   headers["Authorization"] = `Bearer ${token}`;
    if (bodyStr) headers["Content-Length"] = Buffer.byteLength(bodyStr);

    const options = {
      hostname : parsed.hostname,
      port     : parsed.port,
      path     : parsed.pathname + parsed.search,
      method,
      headers,
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", (err) => resolve({ status: 0, body: { error: err.message } }));
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

// ──────────────────────────────────────────
// RESULT TRACKER
// ──────────────────────────────────────────
const results = { pass: 0, fail: 0, skip: 0, rows: [] };

function log(method, url, status, note = "") {
  const ok    = status >= 200 && status < 300;
  const skip  = status === 0;
  const icon  = skip ? `${YELLOW}⚠ SKIP` : ok ? `${GREEN}✓ PASS` : `${RED}✗ FAIL`;
  const color = skip ? YELLOW : ok ? GREEN : RED;

  if (skip)  results.skip++;
  else if (ok) results.pass++;
  else         results.fail++;

  results.rows.push({ method, url, status, ok, skip });

  const short = url.replace("http://localhost:5000", "[ADMIN:5000]")
                    .replace("http://localhost:5008", "[SELLER:5008]");
  console.log(
    `  ${icon}${RESET}  ${color}${method.padEnd(7)}${RESET}  ${short.padEnd(55)} ${color}[${status}]${RESET}  ${note}`
  );
}

function section(title) {
  console.log(`\n${BOLD}${CYAN}━━━  ${title}  ━━━${RESET}`);
}

// ──────────────────────────────────────────
// MAIN
// ──────────────────────────────────────────
async function main() {
  console.log(`\n${BOLD}${"═".repeat(65)}`);
  console.log(`  ChotaBeta — Local API Test Suite`);
  console.log(`  Admin  → ${ADMIN_BASE}`);
  console.log(`  Seller → ${SELLER_BASE}`);
  console.log(`${"═".repeat(65)}${RESET}\n`);

  let ADMIN_TOKEN  = null;
  let SELLER_TOKEN = null;

  // ════════════════════════════════════════
  //  HEALTH CHECKS
  // ════════════════════════════════════════
  section("HEALTH CHECKS");

  let r = await request("GET", `${ADMIN_BASE}/health`);
  log("GET", `${ADMIN_BASE}/health`, r.status, r.body?.message || "");

  r = await request("GET", `${SELLER_BASE}/health`);
  log("GET", `${SELLER_BASE}/health`, r.status, r.body?.message || "");

  // ════════════════════════════════════════
  //  ADMIN AUTH
  // ════════════════════════════════════════
  section("ADMIN — AUTH");

  r = await request("POST", `${ADMIN_BASE}/api/auth/admin-login`, {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  log("POST", `${ADMIN_BASE}/api/auth/admin-login`, r.status);
  const adminTokenCaptured = r.body?.data?.token || r.body?.token;
  if (adminTokenCaptured) {
    ADMIN_TOKEN = adminTokenCaptured;
    console.log(`  ${GREEN}  🔑 Admin Token captured!${RESET}`);
  } else {
    console.log(`  ${RED}  ⚠ Admin Token NOT found — protected routes will fail${RESET}`);
  }

  r = await request("POST", `${ADMIN_BASE}/api/auth/login`, {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  log("POST", `${ADMIN_BASE}/api/auth/login`, r.status);

  r = await request("POST", `${ADMIN_BASE}/api/auth/forgot-password`, {
    email: ADMIN_EMAIL,
  });
  log("POST", `${ADMIN_BASE}/api/auth/forgot-password`, r.status);

  // ════════════════════════════════════════
  //  ADMIN — PUBLIC GET ROUTES
  // ════════════════════════════════════════
  section("ADMIN — PUBLIC GET ROUTES");

  const publicGetRoutes = [
    "/api/category",
    "/api/brands",
    "/api/sellers",
    "/api/stores",
    "/api/products",
    "/api/order-items",
    "/api/tax/rates",
    "/api/promos",
    "/api/faqs",
    "/api/delivery-boys",
    "/api/banners",
    "/api/featured-sections",
    "/api/delivery-zones",
  ];

  for (const route of publicGetRoutes) {
    r = await request("GET", `${ADMIN_BASE}${route}`);
    log("GET", `${ADMIN_BASE}${route}`, r.status,
        r.body?.data ? `count: ${Array.isArray(r.body.data) ? r.body.data.length : "?"}` : "");
  }

  // ════════════════════════════════════════
  //  ADMIN — PROTECTED GET ROUTES
  // ════════════════════════════════════════
  section("ADMIN — PROTECTED GET ROUTES");

  const protectedGetRoutes = [
    "/api/stats",
    "/api/users",
    "/api/wallet-transactions",
    "/api/tax/classes",
    "/api/notifications",
    "/api/app-notifications",
    "/api/roles",
    "/api/admin-users",
    "/api/settings",
    "/api/system-updates",
    "/api/subscriptions/plans",
    "/api/subscriptions/seller-subscriptions",
    "/api/subscriptions/transactions",
    "/api/settlements",
    "/api/sellers/withdrawals",
    "/api/sellers/withdrawals-history",
    "/api/sellers/settlements",
    "/api/sellers/settlements-history",
    "/api/delivery-boys/zones",
    "/api/delivery-boys/earnings",
    "/api/delivery-boys/earnings-history",
    "/api/delivery-boys/cash-collections",
    "/api/delivery-boys/cash-history",
    "/api/delivery-boys/withdrawals",
    "/api/delivery-boys/withdrawals-history",
    "/api/brands/bulk-upload/template",
    "/api/product-faqs",
  ];

  for (const route of protectedGetRoutes) {
    r = await request("GET", `${ADMIN_BASE}${route}`, null, ADMIN_TOKEN);
    log("GET", `${ADMIN_BASE}${route}`, r.status,
        r.body?.data ? `count: ${Array.isArray(r.body.data) ? r.body.data.length : "?"}` : "");
  }

  // ════════════════════════════════════════
  //  ADMIN — POST / PUT / DELETE (Sample)
  // ════════════════════════════════════════
  section("ADMIN — POST/PUT/DELETE (Sample Tests)");

  // Create Category
  const slug = `test-cat-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  r = await request("POST", `${ADMIN_BASE}/api/category/create`, {
    title: `Test Category ${Date.now()}`,
    slug,
    description: "Test",
    status: "active",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/category/create`, r.status, r.body?.message || "");
  const newCatId = r.body?.data?.id || r.body?.id;

  // Update Category
  if (newCatId) {
    r = await request("PUT", `${ADMIN_BASE}/api/category/${newCatId}`, {
      title: "Updated Test Category",
    }, ADMIN_TOKEN);
    log("PUT", `${ADMIN_BASE}/api/category/${newCatId}`, r.status, r.body?.message || "");

    // Delete Category
    r = await request("DELETE", `${ADMIN_BASE}/api/category/${newCatId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/category/${newCatId}`, r.status, r.body?.message || "");
  }

  // Create Brand
  const brandSlug = `testbrand-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  r = await request("POST", `${ADMIN_BASE}/api/brands/create`, {
    title: `TestBrand-${Date.now()}`,
    slug: brandSlug,
    description: "Test brand",
    status: "active",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/brands/create`, r.status, r.body?.message || "");
  const newBrandId = r.body?.data?.id || r.body?.id;

  if (newBrandId) {
    r = await request("DELETE", `${ADMIN_BASE}/api/brands/${newBrandId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/brands/${newBrandId}`, r.status, r.body?.message || "");
  }

  // Create Promo
  r = await request("POST", `${ADMIN_BASE}/api/promos`, {
    code: `TEST${Date.now()}`,
    description: "Test promo",
    discount_type: "flat",
    discount_amount: 10,
    min_order_total: 100,
    max_total_usage: 5,
    max_usage_per_user: 1,
    promo_mode: "instant",
    start_date: new Date().toISOString(),
    end_date: new Date(Date.now() + 7 * 86400000).toISOString(),
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/promos`, r.status, r.body?.message || "");
  const newPromoId = r.body?.data?.id || r.body?.id;

  if (newPromoId) {
    r = await request("PUT", `${ADMIN_BASE}/api/promos/${newPromoId}`, {
      description: "Updated promo",
    }, ADMIN_TOKEN);
    log("PUT", `${ADMIN_BASE}/api/promos/${newPromoId}`, r.status, r.body?.message || "");

    r = await request("DELETE", `${ADMIN_BASE}/api/promos/${newPromoId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/promos/${newPromoId}`, r.status, r.body?.message || "");
  }

  // Create FAQ
  r = await request("POST", `${ADMIN_BASE}/api/faqs`, {
    question: "Test FAQ?",
    answer: "Test Answer",
    status: "active",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/faqs`, r.status, r.body?.message || "");
  const newFaqId = r.body?.data?.id || r.body?.id;

  if (newFaqId) {
    r = await request("PUT", `${ADMIN_BASE}/api/faqs/${newFaqId}`, {
      answer: "Updated Answer",
    }, ADMIN_TOKEN);
    log("PUT", `${ADMIN_BASE}/api/faqs/${newFaqId}`, r.status, r.body?.message || "");

    r = await request("DELETE", `${ADMIN_BASE}/api/faqs/${newFaqId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/faqs/${newFaqId}`, r.status, r.body?.message || "");
  }

  // Create Delivery Zone
  r = await request("POST", `${ADMIN_BASE}/api/delivery-zones`, {
    name: `TestZone-${Date.now()}`,
    slug: `testzone-${Date.now()}`,
    center_latitude: "17.41581757",
    center_longitude: "78.50075745",
    radius_km: 5,
    regular_delivery_charges: 25,
    free_delivery_amount: 199,
    delivery_time_per_km: 5,
    rush_delivery_charges: 50,
    rush_delivery_time_per_km: 3,
    buffer_time: 10,
    status: "active",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/delivery-zones`, r.status, r.body?.message || "");
  const newZoneId = r.body?.data?.id || r.body?.id;

  if (newZoneId) {
    r = await request("DELETE", `${ADMIN_BASE}/api/delivery-zones/${newZoneId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/delivery-zones/${newZoneId}`, r.status, r.body?.message || "");
  }

  // Tax Rate
  r = await request("POST", `${ADMIN_BASE}/api/tax/rates/create`, {
    title: "IGST",
    rate: 5,
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/tax/rates/create`, r.status, r.body?.message || "");
  const newTaxId = r.body?.data?.id || r.body?.id;

  if (newTaxId) {
    r = await request("PUT", `${ADMIN_BASE}/api/tax/rates/${newTaxId}`, { rate: 6 }, ADMIN_TOKEN);
    log("PUT", `${ADMIN_BASE}/api/tax/rates/${newTaxId}`, r.status, r.body?.message || "");

    r = await request("DELETE", `${ADMIN_BASE}/api/tax/rates/${newTaxId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/tax/rates/${newTaxId}`, r.status, r.body?.message || "");
  }

  // Notification mark-all-read
  r = await request("POST", `${ADMIN_BASE}/api/notifications/mark-all-read`, {}, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/notifications/mark-all-read`, r.status, r.body?.message || "");

  // Settings GET & POST
  r = await request("GET", `${ADMIN_BASE}/api/settings`, null, ADMIN_TOKEN);
  log("GET", `${ADMIN_BASE}/api/settings`, r.status);

  r = await request("POST", `${ADMIN_BASE}/api/settings`, {
    key: "test_key",
    value: "test_value",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/settings`, r.status, r.body?.message || "");

  // Admin Users POST, PUT, DELETE
  const testAdminEmail = `testadmin-${Date.now()}@chotabeta.com`;
  r = await request("POST", `${ADMIN_BASE}/api/admin-users`, {
    email: testAdminEmail,
    password: "SecurePass@123",
    name: "Test Admin User",
    mobile: "9988776655",
    role: "Manager",
  }, ADMIN_TOKEN);
  log("POST", `${ADMIN_BASE}/api/admin-users`, r.status, r.body?.message || "");
  const newAdminUserId = r.body?.userId;

  if (newAdminUserId) {
    r = await request("PUT", `${ADMIN_BASE}/api/admin-users/${newAdminUserId}`, {
      name: "Updated Test Admin User",
    }, ADMIN_TOKEN);
    log("PUT", `${ADMIN_BASE}/api/admin-users/${newAdminUserId}`, r.status, r.body?.message || "");

    r = await request("DELETE", `${ADMIN_BASE}/api/admin-users/${newAdminUserId}`, null, ADMIN_TOKEN);
    log("DELETE", `${ADMIN_BASE}/api/admin-users/${newAdminUserId}`, r.status, r.body?.message || "");
  }

  // Order Items GET
  r = await request("GET", `${ADMIN_BASE}/api/order-items`, null, ADMIN_TOKEN);
  log("GET", `${ADMIN_BASE}/api/order-items`, r.status,
      `total: ${r.body?.pagination?.total || "?"}`);

  // ════════════════════════════════════════
  //  SELLER — AUTH
  // ════════════════════════════════════════
  section("SELLER — AUTH (port 5008)");

  r = await request("POST", `${SELLER_BASE}/api/auth/login`, {
    email: SELLER_EMAIL,
    password: SELLER_PASSWORD,
  });
  log("POST", `${SELLER_BASE}/api/auth/login`, r.status);
  const sellerTokenCaptured = r.body?.access_token || r.body?.token;
  if (sellerTokenCaptured) {
    SELLER_TOKEN = sellerTokenCaptured;
    console.log(`  ${GREEN}  🔑 Seller Token captured!${RESET}`);
  } else {
    console.log(`  ${YELLOW}  ⚠ Seller Token NOT found (wrong credentials?) — using null${RESET}`);
  }

  r = await request("GET", `${SELLER_BASE}/api/auth/profile`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/auth/profile`, r.status, r.body?.data?.email || "");

  // ════════════════════════════════════════
  //  SELLER — DASHBOARD
  // ════════════════════════════════════════
  section("SELLER — DASHBOARD");
  r = await request("GET", `${SELLER_BASE}/api/dashboard/stats`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/dashboard/stats`, r.status);

  // ════════════════════════════════════════
  //  SELLER — PRODUCTS
  // ════════════════════════════════════════
  section("SELLER — PRODUCTS");

  r = await request("GET", `${SELLER_BASE}/api/products`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/products`, r.status,
      r.body?.data ? `count: ${Array.isArray(r.body.data) ? r.body.data.length : "?"}` : "");
  const firstProduct = Array.isArray(r.body?.data) ? r.body.data[0] : null;

  if (firstProduct) {
    r = await request("GET", `${SELLER_BASE}/api/products/${firstProduct.id}`, null, SELLER_TOKEN);
    log("GET", `${SELLER_BASE}/api/products/${firstProduct.id}`, r.status, firstProduct.title || "");

    r = await request("GET", `${SELLER_BASE}/api/products/${firstProduct.id}/faqs`, null, SELLER_TOKEN);
    log("GET", `${SELLER_BASE}/api/products/${firstProduct.id}/faqs`, r.status);

    r = await request("PUT", `${SELLER_BASE}/api/products/${firstProduct.id}/status`, {
      status: firstProduct.status,
    }, SELLER_TOKEN);
    log("PUT", `${SELLER_BASE}/api/products/${firstProduct.id}/status`, r.status, r.body?.message || "");
  }

  // ════════════════════════════════════════
  //  SELLER — ORDERS
  // ════════════════════════════════════════
  section("SELLER — ORDERS");

  r = await request("GET", `${SELLER_BASE}/api/orders`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/orders`, r.status,
      `total: ${r.body?.pagination?.total || "?"}`);
  const firstOrder = Array.isArray(r.body?.data) ? r.body.data[0] : null;

  if (firstOrder) {
    const orderIdToQuery = firstOrder.orderId || firstOrder.id;
    r = await request("GET", `${SELLER_BASE}/api/orders/${orderIdToQuery}`, null, SELLER_TOKEN);
    log("GET", `${SELLER_BASE}/api/orders/${orderIdToQuery}`, r.status, `order #${orderIdToQuery}`);
  } else {
    console.log(`  ${YELLOW}  ⚠ No orders found for this seller — skipping order by ID test${RESET}`);
  }

  r = await request("GET", `${SELLER_BASE}/api/orders/returns/list`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/orders/returns/list`, r.status);

  // ════════════════════════════════════════
  //  SELLER — STORES
  // ════════════════════════════════════════
  section("SELLER — STORES");

  r = await request("GET", `${SELLER_BASE}/api/stores`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/stores`, r.status,
      r.body?.data ? `count: ${Array.isArray(r.body.data) ? r.body.data.length : "?"}` : "");
  const firstStore = Array.isArray(r.body?.data) ? r.body.data[0] : null;

  if (firstStore) {
    r = await request("GET", `${SELLER_BASE}/api/stores/${firstStore.id}`, null, SELLER_TOKEN);
    log("GET", `${SELLER_BASE}/api/stores/${firstStore.id}`, r.status, firstStore.name || "");
  }

  // ════════════════════════════════════════
  //  SELLER — WALLET
  // ════════════════════════════════════════
  section("SELLER — WALLET");

  r = await request("GET", `${SELLER_BASE}/api/wallet/balance`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/wallet/balance`, r.status,
      r.body?.data ? `balance: ₹${r.body.data.balance || 0}` : "");

  r = await request("GET", `${SELLER_BASE}/api/wallet/transactions`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/wallet/transactions`, r.status);

  r = await request("GET", `${SELLER_BASE}/api/wallet/withdrawals`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/wallet/withdrawals`, r.status);

  // ════════════════════════════════════════
  //  SELLER — META
  // ════════════════════════════════════════
  section("SELLER — META");

  const metaRoutes = [
    "/api/meta/categories",
    "/api/meta/brands",
    "/api/meta/attributes",
    "/api/meta/tax-rates",
    "/api/meta/subscription-plans",
    "/api/meta/subscriptions/active",
    "/api/meta/subscriptions/history",
  ];

  for (const route of metaRoutes) {
    r = await request("GET", `${SELLER_BASE}${route}`, null, SELLER_TOKEN);
    log("GET", `${SELLER_BASE}${route}`, r.status,
        r.body?.data ? `count: ${Array.isArray(r.body.data) ? r.body.data.length : "?"}` : "");
  }

  // ════════════════════════════════════════
  //  SELLER — SETTLEMENTS
  // ════════════════════════════════════════
  section("SELLER — SETTLEMENTS");
  r = await request("GET", `${SELLER_BASE}/api/settlements`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/settlements`, r.status);

  // ════════════════════════════════════════
  //  SELLER — NOTIFICATIONS
  // ════════════════════════════════════════
  section("SELLER — NOTIFICATIONS");

  r = await request("GET", `${SELLER_BASE}/api/notifications`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/notifications`, r.status);

  r = await request("PUT", `${SELLER_BASE}/api/notifications/mark-read`, {}, SELLER_TOKEN);
  log("PUT", `${SELLER_BASE}/api/notifications/mark-read`, r.status, r.body?.message || "");

  // ════════════════════════════════════════
  //  SELLER — ROLES
  // ════════════════════════════════════════
  section("SELLER — ROLES");

  r = await request("GET", `${SELLER_BASE}/api/roles`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/roles`, r.status);

  r = await request("GET", `${SELLER_BASE}/api/roles/permissions/list`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/roles/permissions/list`, r.status);

  r = await request("GET", `${SELLER_BASE}/api/roles/system-users/list`, null, SELLER_TOKEN);
  log("GET", `${SELLER_BASE}/api/roles/system-users/list`, r.status);

  // ════════════════════════════════════════
  //  FINAL SUMMARY
  // ════════════════════════════════════════
  const total = results.pass + results.fail + results.skip;
  console.log(`\n${BOLD}${"═".repeat(65)}`);
  console.log(`  RESULTS SUMMARY`);
  console.log(`${"═".repeat(65)}${RESET}`);
  console.log(`  ${GREEN}${BOLD}PASS  : ${results.pass}${RESET}`);
  console.log(`  ${RED}${BOLD}FAIL  : ${results.fail}${RESET}`);
  console.log(`  ${YELLOW}${BOLD}SKIP  : ${results.skip}${RESET}`);
  console.log(`  ${BOLD}TOTAL : ${total}${RESET}`);
  console.log(`${BOLD}${"═".repeat(65)}${RESET}\n`);

  if (results.fail > 0) {
    console.log(`${RED}${BOLD}  ❌ Failed Routes:${RESET}`);
    results.rows
      .filter((x) => !x.ok && !x.skip)
      .forEach((x) =>
        console.log(`  ${RED}→ ${x.method} ${x.url} [${x.status}]${RESET}`)
      );
    console.log();
  }
}

main().catch(console.error);
