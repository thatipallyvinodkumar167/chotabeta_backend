const crypto = require("crypto");
const { query } = require("./db.service");

function createSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
    
  }
function createUuid() {
  return crypto.randomUUID();
}

function createOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function ensureWishlist(userId) {
  const wishlists = await query(
    `SELECT id, title, slug
     FROM wishlists
     WHERE user_id = :userId
     ORDER BY id ASC
     LIMIT 1`,
    { userId }
  );

  if (wishlists.length > 0) {
    return wishlists[0];
  }

  const slug = `wishlist-${userId}`;
  await query(
    `INSERT INTO wishlists (user_id, title, slug, created_at, updated_at)
     VALUES (:userId, 'My Wishlist', :slug, NOW(), NOW())`,
    { userId, slug }
  );

  const created = await query(
    `SELECT id, title, slug
     FROM wishlists
     WHERE user_id = :userId AND slug = :slug
     LIMIT 1`,
    { userId, slug }
  );

  return created[0];
}

async function ensureCart(userId) {
  const carts = await query(
    `SELECT id, uuid
     FROM carts
     WHERE user_id = :userId
     ORDER BY id ASC
     LIMIT 1`,
    { userId }
  );

  if (carts.length > 0) {
    return carts[0];
  }

  const uuid = createUuid();
  await query(
    `INSERT INTO carts (uuid, user_id, created_at, updated_at)
     VALUES (:uuid, :userId, NOW(), NOW())`,
    { uuid, userId }
  );

  const created = await query(
    `SELECT id, uuid
     FROM carts
     WHERE user_id = :userId AND uuid = :uuid
     LIMIT 1`,
    { userId, uuid }
  );

  return created[0];
}

function buildPagination(page, limit) {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

module.exports = {
  buildPagination,
  createOtp,
  createSlug,
  createUuid,
  ensureCart,
  ensureWishlist,
};
