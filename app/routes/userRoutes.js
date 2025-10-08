const express = require('express');
const UserController = require('../controller/UserController');

const router = express.Router();

router.get("/", UserController.index);
router.get("/products/:slug", UserController.productDetails);

module.exports = router;