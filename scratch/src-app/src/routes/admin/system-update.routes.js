const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/system-update.controller');
const { upload } = require('../../middleware/admin/upload');

router.get('/', controller.getSystemUpdates);
router.post('/', upload.single('update_file'), controller.createSystemUpdate);

module.exports = {
    systemUpdateRouter: router
};
