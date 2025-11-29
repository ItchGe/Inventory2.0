const Order = require('../models/Order');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');

// @desc    Get all orders with pagination
// @route   GET /api/orders
// @access  Public
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.supplierId) {
      filter.supplierId = req.query.supplierId;
    }

    const orders = await Order.find(filter)
      .populate('supplierId', 'name contact email')
      .populate('items.productId', 'sku name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      count: orders.length,
      total,
      pagination: {
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: orders
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Public
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('supplierId', 'name contact email phone address')
      .populate('items.productId', 'sku name price stock');
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
  try {
    // Validate supplier exists
    const supplier = await Supplier.findById(req.body.supplierId);
    if (!supplier) {
      return res.status(404).json({ 
        success: false, 
        error: 'Supplier not found' 
      });
    }

    // Validate all products exist
    for (let item of req.body.items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ 
          success: false, 
          error: `Product with ID ${item.productId} not found` 
        });
      }
      // Auto-fill price if not provided
      if (!item.price) {
        item.price = product.price;
      }
    }

    const order = new Order(req.body);
    await order.save();

    // Populate the order before sending response
    await order.populate('supplierId', 'name contact email');
    await order.populate('items.productId', 'sku name');
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        error: messages 
      });
    }
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Public
exports.updateOrder = async (req, res) => {
  try {
    // If updating supplier, validate it exists
    if (req.body.supplierId) {
      const supplier = await Supplier.findById(req.body.supplierId);
      if (!supplier) {
        return res.status(404).json({ 
          success: false, 
          error: 'Supplier not found' 
        });
      }
    }

    // If updating items, validate products exist
    if (req.body.items) {
      for (let item of req.body.items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          return res.status(404).json({ 
            success: false, 
            error: `Product with ID ${item.productId} not found` 
          });
        }
      }
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { 
        new: true, 
        runValidators: true 
      }
    )
    .populate('supplierId', 'name contact email')
    .populate('items.productId', 'sku name');

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: order
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        error: messages 
      });
    }
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Public
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }

    res.json({
      success: true,
      message: 'Order deleted successfully',
      data: order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Public
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'processing', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid status value' 
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
    .populate('supplierId', 'name contact')
    .populate('items.productId', 'sku name');

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};
