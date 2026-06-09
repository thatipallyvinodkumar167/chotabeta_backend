const express = require('express');
const { getCustomers } = require('../../controllers/admin/user.controller');

const userRouter = express.Router();

userRouter.get('/', getCustomers);

module.exports = {
    userRouter
};
