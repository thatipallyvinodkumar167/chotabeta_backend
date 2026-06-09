const express = require("express");
const {
  getRoles,
  getPermissions,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  updateRolePermissions,
  getSystemUsers,
  createSystemUser,
  updateSystemUser,
  deleteSystemUser
} = require("../../controllers/seller/role.controller");

const roleRouter = express.Router();

roleRouter.get("/", getRoles);
roleRouter.post("/", createRole);
roleRouter.get("/permissions/list", getPermissions);
roleRouter.get("/system-users/list", getSystemUsers);
roleRouter.post("/system-users", createSystemUser);
roleRouter.put("/system-users/:id", updateSystemUser);
roleRouter.delete("/system-users/:id", deleteSystemUser);
roleRouter.get("/:id", getRoleById);
roleRouter.put("/:id", updateRole);
roleRouter.delete("/:id", deleteRole);
roleRouter.post("/:id/permissions", updateRolePermissions);

module.exports = {
  roleRouter,
};
