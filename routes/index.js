const { apiRouter: adminRouter } = require("./admin");
const { apiRouter: sellerRouter } = require("./seller");

module.exports = {
  adminRouter,
  sellerRouter
};
