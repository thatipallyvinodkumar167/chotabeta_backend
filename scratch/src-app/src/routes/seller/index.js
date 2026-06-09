const express = require("express");
const { authRouter } = require("./auth.routes");
const { dashboardRouter } = require("./dashboard.routes");
const { productRouter } = require("./product.routes");
const { orderRouter } = require("./order.routes");
const { walletRouter } = require("./wallet.routes");
const { storeRouter } = require("./store.routes");
const { metaRouter } = require("./meta.routes");
const { roleRouter } = require("./role.routes");
const { settlementRouter } = require("./settlement.routes");
const { notificationRouter } = require("./notification.routes");

const apiRouter = express.Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/products", productRouter);
apiRouter.use("/orders", orderRouter);
apiRouter.use("/wallet", walletRouter);
apiRouter.use("/stores", storeRouter);
apiRouter.use("/meta", metaRouter);
apiRouter.use("/roles", roleRouter);
apiRouter.use("/settlements", settlementRouter);
apiRouter.use("/notifications", notificationRouter);

module.exports = {
  apiRouter,
};
