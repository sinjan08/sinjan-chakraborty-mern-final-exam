const Category = require("../models/CategoryModel");
const Product = require("../models/ProductModel");
const { createCategorySchema, updateCategorySchema } = require("../rules/categoryRule");
const slugify = require('slugify');
const { createProductSchema, updateProductSchema } = require("../rules/productRules");
const path = require('path');
const fs = require("fs");

class AdminController {
  async index(req, res) {
    try {
      const totalProducts = await Product.countDocuments({ isDeleted: false });
      const totalCategories = await Category.countDocuments({ isDeleted: false });

      res.render('pages/dashboard', {
        title: 'Dashboard',
        subtitle: 'Overview of product statistics',
        active: 'dashboard',
        totalProducts,
        totalCategories,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin');
    }
  }

  async categoryList(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false });

      res.render('pages/categories', {
        title: 'Categories',
        subtitle: 'List of categories',
        active: 'categories',
        categories,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin');
    }
  }

  async createCategoryForm(req, res) {
    try {
      res.render('pages/categoryCreate', {
        title: 'Add Category',
        subtitle: 'Create a new product category',
        active: 'category',
        category: null,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/category');
    }
  }

  async editCategoryForm(req, res) {
    try {
      const category = await Category.findById(req.params.id);

      res.render('pages/categoryCreate', {
        title: 'Edit Category',
        subtitle: 'Edit product category',
        active: 'category',
        category,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/category');
    }
  }

  async createCategory(req, res) {
    try {
      const { error } = createCategorySchema.validate(req.body);
      if (error) {
        req.flash('error', error.details[0].message);
        res.redirect('/admin/category');
      }

      const { name } = req.body;
      const slug = slugify(name, {
        lower: true
      });

      const category = await Category.findOne({ slug });
      if (category) {
        req.flash('error', 'Category already exists');
        res.redirect('/admin/category');
      }

      const newCategory = new Category({
        name,
        slug
      });

      if (!newCategory) {
        req.flash('error', 'Failed to create category');
        res.redirect('/admin/category');
      }

      await newCategory.save();
      req.flash('success', 'Category created successfully');
      res.redirect('/admin/category');
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/category');
    }
  }

  async updateCategory(req, res) {
    try {
      const { error } = updateCategorySchema.validate(req.body);

      if (error) {
        req.flash('error', error?.details[0]?.message);
        return res.redirect('/admin/category');
      }

      const { id, name } = req.body;
      const slug = slugify(name, { lower: true });

      const category = await Category.findById(id);

      if (!category) {
        req.flash('error', 'Category not found');
        return res.redirect('/admin/category');
      }

      if (category.slug !== slug) {
        const existing = await Category.findOne({ slug });
        if (existing) {
          req.flash('error', 'Category already exists');
          return res.redirect('/admin/category');
        }
      }

      await Category.findByIdAndUpdate(id, { name, slug });

      req.flash('success', 'Category updated successfully');
      return res.redirect('/admin/category');

    } catch (err) {
      req.flash('error', err.message);
      return res.redirect('/admin/category');
    }
  }


  async deleteCategory(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        req.flash('error', 'Category not found');
        res.redirect('/admin/category');
      }

      await Category.findByIdAndUpdate(req.params.id, { isDeleted: true });
      req.flash('success', 'Category deleted successfully');
      res.redirect('/admin/category');
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/category');
    }
  }

  /* ------------------ PRODUCT MANAGEMENT ------------------ */

  async productList(req, res) {
    try {
      const query = [
        {
          $match: { isDeleted: false }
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
        },
        {
          $sort: {
            createdAt: -1
          }
        }
      ];

      const products = await Product.aggregate(query);

      res.render('pages/products', {
        title: 'Products',
        subtitle: 'List of products',
        active: 'products',
        products,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin');
    }
  }

  async createProductForm(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });

      res.render('pages/createProduct', {
        title: 'Add Product',
        subtitle: 'Create a new product',
        active: 'products',
        product: null,
        categories,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/products');
    }
  }

  async editProductForm(req, res) {
    try {
      const product = await Product.findById(req.params.id);
      const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });
      res.render('pages/createProduct', {
        title: 'Edit Product',
        subtitle: 'Edit product',
        active: 'products',
        product,
        categories,
        userRole: 'admin'
      });
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/products');
    }
  }


  async createProduct(req, res) {
    try {
      const { error } = createProductSchema.validate(req.body);

      if (error) {
        fs.unlinkSync(req.file.path);
        req.flash('error', error.details[0].message);
        return res.redirect('/admin/products');
      }
      console.log("11")
      if (!req.file) {
        req.flash('error', 'Product image is required');
        return res.redirect('/admin/products');
      }

      const { name, category, description } = req.body;
      const slug = slugify(name, { lower: true, strict: true });

      const existingProduct = await Product.findOne({ slug });
      if (existingProduct) {
        fs.unlinkSync(req.file.path);
        req.flash('error', 'Product already exists');
        return res.redirect('/admin/products');
      }

      const product = await Product.create({
        name: name.trim(),
        category,
        description: description?.trim() || '',
        slug,
        image: req.file.filename,
        isDeleted: false
      });

      if (!product) {
        fs.unlinkSync(req.file.path);
        req.flash('error', 'Failed to create product');
        return res.redirect('/admin/products');
      }

      req.flash('success', 'Product created successfully');
      return res.redirect('/admin/products');
    } catch (err) {
      fs.unlinkSync(req.file.path);
      console.error('Product creation error:', err);
      req.flash('error', 'An unexpected error occurred while creating the product.');
      return res.redirect('/admin/products');
    }
  }

  async updateProduct(req, res) {
    try {
      const { error } = updateProductSchema.validate(req.body);
      if (error) {
        req.flash('error', error.details[0].message);
        return res.redirect('/admin/products');
      }

      const { id, name, category, description } = req.body;
      const slug = slugify(name, { lower: true, strict: true });

      const product = await Product.findById(id);
      if (!product) {
        req.flash('error', 'Product not found');
        return res.redirect('/admin/products');
      }

      if (product.slug !== slug) {
        const existingProduct = await Product.findOne({ slug });
        if (existingProduct) {
          req.flash('error', 'Product already exists');
          return res.redirect('/admin/products');
        }
      }

      let updatedImage = product.image;
      if (req.file) {
        const oldImagePath = path.join(process.cwd(), 'uploads', product.image);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
        updatedImage = req.file.filename;
      }

      await Product.findByIdAndUpdate(id, {
        name: name.trim(),
        category,
        description: description?.trim() || '',
        slug,
        image: updatedImage,
        isDeleted: false
      });

      req.flash('success', 'Product updated successfully');
      return res.redirect('/admin/products');
    } catch (err) {
      console.error('Product update error:', err);
      req.flash('error', 'An unexpected error occurred while updating the product.');
      return res.redirect('/admin/products');
    }
  }



  async deleteProduct(req, res) {
    try {

      const product = await Product.findById(req.params.id);
      if (!product) {
        req.flash('error', 'Product not found');
        res.redirect('/admin/products');
      }

      // const oldImagePath = path.join(process.cwd(), 'uploads', product.image);
      // if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);

      await Product.findByIdAndUpdate(req.params.id, { isDeleted: true });
      req.flash('success', 'Product deleted successfully');
      res.redirect('/admin/products');
    } catch (err) {
      req.flash('error', err.message);
      res.redirect('/admin/products');
    }
  }
}

module.exports = new AdminController();
