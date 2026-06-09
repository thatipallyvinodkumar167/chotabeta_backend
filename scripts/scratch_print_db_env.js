const { env } = require("./src/config/Admin/env");
console.log("DB config:");
console.log("DB_SOURCE:", process.env.DB_SOURCE);
console.log("dbHost:", env.dbHost);
console.log("dbPort:", env.dbPort);
console.log("dbUser:", env.dbUser);
console.log("dbName:", env.dbName);
console.log("dbSsl:", env.dbSsl);
