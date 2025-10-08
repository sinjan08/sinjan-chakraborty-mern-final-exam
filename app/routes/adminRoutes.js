const express = require('express');
const AdminController = require('../controller/AdminController');
const fileUpload = require('../utils/fileUploader');
const router = express.Router();

router.get("/", AdminController.index);
router.get("/category", AdminController.categoryList);
router.get("/category/new", AdminController.createCategoryForm);
router.post("/category/create", AdminController.createCategory);
router.get("/category/edit/:id", AdminController.editCategoryForm);
router.post("/category/update", AdminController.updateCategory);
router.post("/category/delete/:id", AdminController.deleteCategory);


router.get("/products", AdminController.productList);
router.get("/products/new", AdminController.createProductForm);
router.post("/products/create", fileUpload.single('image'), AdminController.createProduct);
router.get("/products/edit/:id", AdminController.editProductForm);
router.post("/products/update", fileUpload.single('image'), AdminController.updateProduct);
router.post("/products/delete/:id", AdminController.deleteProduct);

module.exports = router