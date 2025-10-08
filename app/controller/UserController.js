const { name } = require("ejs");
const Category = require("../models/CategoryModel");
const Product = require("../models/ProductModel");

class UserController {
  async index(req, res) {
    try {
      const products = await Product.find({ isDeleted: false }).sort({ createdAt: -1 });
      const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });

      res.render('pages/allProducts', {
        title: 'Products',
        subtitle: 'All Products',
        active: 'products',
        products,
        categories,
        userRole: 'user'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/');
    }
  }


  async productDetails(req, res) {
    try {
      const { slug } = req.params;
      if (!slug) {
        req.flash('error', 'Product not found');
        res.redirect('/');
      }
      const query = [
        {
          $match: { slug: slug }
        },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "category"
          }
        },
        {
          $unwind: "$category"
        }
      ];

      const productDetails = await Product.aggregate(query);
      const product = productDetails[0] || null;

      res.render('pages/productDetails', {
        title: product.name,
        subtitle: 'Product Details',
        active: 'products',
        product,
        userRole: 'user'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/');
    }
  }
}

module.exports = new UserController();