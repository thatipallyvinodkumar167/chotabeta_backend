const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/role.controller');

router.get('/', controller.getRoles);
router.post('/', controller.createRole);
router.put('/:id', controller.updateRole);
router.delete('/:id', controller.deleteRole);
router.put('/:id/permissions', controller.updateRolePermissions);

module.exports = {
    roleRouter: router
};
