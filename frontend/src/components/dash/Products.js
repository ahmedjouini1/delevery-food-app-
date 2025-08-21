// src/components/dash/Products.js
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import { 
  getProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} from '../../services/api';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  // Filters & pagination
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [availability, setAvailability] = useState(''); // '', 'in', 'out'
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(12);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    image: null,
    imagePreview: null
  });

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  // Derived filtered + paginated list
  const filtered = products.filter((p) => {
    const matchSearch = search
      ? (p.name || '').toLowerCase().includes(search.toLowerCase()) || (p.description || '').toLowerCase().includes(search.toLowerCase())
      : true;
    const matchCat = categoryFilter ? (p.category || '') === categoryFilter : true;
    const matchAvail = availability
      ? availability === 'in'
        ? (p.inStock === true || p.stock > 0)
        : (p.inStock === false || p.stock === 0)
      : true;
    return matchSearch && matchCat && matchAvail;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  // Load products on component mount
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await getProducts();
      setProducts(response.products || []);
    } catch (error) {
      console.error('Error loading products:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load products'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ 
        ...formData, 
        image: file,
        imagePreview: URL.createObjectURL(file)
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      description: '',
      category: '',
      image: null,
      imagePreview: null
    });
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const productData = new FormData();
      productData.append('name', formData.name);
      productData.append('price', formData.price);
      productData.append('description', formData.description);
      productData.append('category', formData.category);
      
      if (formData.image) {
        productData.append('image', formData.image);
      }

      if (editingProduct) {
        // Update existing product
        await updateProduct(editingProduct._id, productData);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Product updated successfully'
        });
      } else {
        // Create new product
        await createProduct(productData);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Product added successfully'
        });
      }

      resetForm();
      setShowModal(false);
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to save product'
      });
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description || '',
      category: product.category || '',
      image: null,
      imagePreview: product.image || null
    });
    setShowModal(true);
  };

  const handleDelete = async (productId, productName) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete "${productName}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await deleteProduct(productId);
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Product has been deleted.'
        });
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to delete product'
        });
      }
    }
  };

  return (
    <div className="products-container">
      {/* Header Section */}
      <motion.div 
        className="products-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-content">
          <h1 className="page-title">
            <i className="fas fa-utensils"></i>
            Product Management
          </h1>
          <p className="page-subtitle">Manage your restaurant menu items</p>
        </div>
        <div className="products-actions">
          <div className="filters-row">
            <input
              type="text"
              className="filter-input"
              placeholder="Search by name or description"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            <select
              className="filter-select"
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Categories</option>
              {[...new Set(products.map(p => p.category).filter(Boolean))].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              className="filter-select"
              value={availability}
              onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
            >
              <option value="">All Availability</option>
              <option value="in">In Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
          <motion.button
          className="add-product-btn"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-plus"></i>
            Add New Product
          </motion.button>
        </div>
      </motion.div>

      {/* Products Grid */}
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      ) : (
        <motion.div 
          className="products-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence>
            {pageItems.map((product) => (
              <motion.div
                key={product._id || product.id}
                className="product-card"
                variants={itemVariants}
                layout
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <div className="product-image">
                  {product.image ? (
                    <img 
                      src={product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`} 
                      alt={product.name}
                      onError={(e) => {
                        e.target.src = '/placeholder-food.jpg';
                      }}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <i className="fas fa-image"></i>
                    </div>
                  )}
                  <div className="product-actions">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleEdit(product)}
                      title="Edit Product"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(product._id || product.id, product.name)}
                      title="Delete Product"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">
                    {product.description || 'No description available'}
                  </p>
                  <div className="product-meta">
                    <span className="product-price">{product.price} DT</span>
                    <span className="product-category">{product.category || 'Uncategorized'}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {products.length === 0 && !loading && (
            <motion.div 
              className="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <i className="fas fa-utensils"></i>
              <h3>No products yet</h3>
              <p>Start by adding your first product to the menu</p>
              <button
                className="add-first-product-btn"
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
              >
                Add Your First Product
              </button>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Pagination Controls */}
      {!loading && filtered.length > 0 && (
        <div className="pagination-bar">
          <div className="per-page">
            <label>Per page:</label>
            <select value={perPage} onChange={(e) => { setPerPage(parseInt(e.target.value, 10)); setPage(1); }}>
              <option value={6}>6</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
          </div>
          <div className="pages">
            <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next
            </button>
          </div>
        </div>
      )}

      {/* Product Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="product-modal"
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>
                  <i className="fas fa-utensils"></i>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  className="close-btn"
                  onClick={() => setShowModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="name">
                      <i className="fas fa-tag"></i>
                      Product Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="price">
                      <i className="fas fa-dollar-sign"></i>
                      Price
                    </label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="category">
                      <i className="fas fa-list"></i>
                      Category
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="appetizers">Appetizers</option>
                      <option value="main-course">Main Course</option>
                      <option value="desserts">Desserts</option>
                      <option value="beverages">Beverages</option>
                      <option value="salads">Salads</option>
                      <option value="soups">Soups</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="description">
                      <i className="fas fa-align-left"></i>
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Enter product description"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="image">
                      <i className="fas fa-image"></i>
                      Product Image
                    </label>
                    <div className="image-upload">
                      <input
                        type="file"
                        id="image"
                        name="image"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="file-input"
                      />
                      <div className="image-preview">
                        {formData.imagePreview ? (
                          <img src={formData.imagePreview.startsWith('http') || formData.imagePreview.startsWith('blob:') ? formData.imagePreview : `http://localhost:5000${formData.imagePreview}`} alt="Preview" />
                        ) : (
                          <div className="upload-placeholder">
                            <i className="fas fa-cloud-upload-alt"></i>
                            <p>Click to upload image</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-btn"
                  >
                    <i className="fas fa-save"></i>
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Products;
