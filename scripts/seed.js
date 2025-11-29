require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const Supplier = require('../src/models/Supplier');
const Order = require('../src/models/Order');

// Sample data
const products = [
  {
    sku: 'LAPTOP-001',
    name: 'Dell XPS 15',
    price: 1499.99,
    stock: 25,
    category: 'Electronics',
    description: 'High-performance laptop with 16GB RAM'
  },
  {
    sku: 'MOUSE-002',
    name: 'Logitech MX Master 3',
    price: 99.99,
    stock: 150,
    category: 'Accessories',
    description: 'Wireless ergonomic mouse'
  },
  {
    sku: 'KEYBOARD-003',
    name: 'Mechanical Keyboard RGB',
    price: 129.99,
    stock: 80,
    category: 'Accessories',
    description: 'RGB mechanical gaming keyboard'
  },
  {
    sku: 'MONITOR-004',
    name: 'LG 27-inch 4K Monitor',
    price: 449.99,
    stock: 40,
    category: 'Electronics',
    description: '27-inch 4K UHD monitor'
  },
  {
    sku: 'HEADSET-005',
    name: 'Sony WH-1000XM5',
    price: 399.99,
    stock: 60,
    category: 'Audio',
    description: 'Noise-cancelling wireless headphones'
  },
  {
    sku: 'WEBCAM-006',
    name: 'Logitech C920',
    price: 79.99,
    stock: 5,
    category: 'Accessories',
    description: 'Full HD 1080p webcam'
  },
  {
    sku: 'CABLE-007',
    name: 'USB-C Cable 2m',
    price: 14.99,
    stock: 200,
    category: 'Cables',
    description: 'USB-C charging cable 2 meters'
  },
  {
    sku: 'CHARGER-008',
    name: '65W USB-C Charger',
    price: 49.99,
    stock: 90,
    category: 'Accessories',
    description: 'Fast charging 65W adapter'
  }
];

const suppliers = [
  {
    name: 'Tech Supplies Inc.',
    contact: 'John Smith',
    email: 'john@techsupplies.com',
    phone: '+1-555-0123',
    address: {
      street: '123 Tech Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA'
    },
    status: 'active'
  },
  {
    name: 'Global Electronics Ltd.',
    contact: 'Sarah Johnson',
    email: 'sarah@globalelectronics.com',
    phone: '+1-555-0456',
    address: {
      street: '456 Innovation Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    },
    status: 'active'
  },
  {
    name: 'Premium Audio Co.',
    contact: 'Mike Davis',
    email: 'mike@premiumaudio.com',
    phone: '+1-555-0789',
    address: {
      street: '789 Sound Boulevard',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'USA'
    },
    status: 'active'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await Supplier.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ Added ${createdProducts.length} products`);

    // Insert suppliers
    const createdSuppliers = await Supplier.insertMany(suppliers);
    console.log(`✅ Added ${createdSuppliers.length} suppliers`);

    // Create sample orders (one by one to trigger pre-save hook)
    const orderData = [
      {
        items: [
          {
            productId: createdProducts[0]._id,
            qty: 5,
            price: createdProducts[0].price
          },
          {
            productId: createdProducts[3]._id,
            qty: 3,
            price: createdProducts[3].price
          }
        ],
        supplierId: createdSuppliers[0]._id,
        status: 'pending',
        notes: 'Urgent delivery required'
      },
      {
        items: [
          {
            productId: createdProducts[1]._id,
            qty: 20,
            price: createdProducts[1].price
          },
          {
            productId: createdProducts[2]._id,
            qty: 10,
            price: createdProducts[2].price
          }
        ],
        supplierId: createdSuppliers[1]._id,
        status: 'completed',
        notes: 'Regular monthly order'
      },
      {
        items: [
          {
            productId: createdProducts[4]._id,
            qty: 15,
            price: createdProducts[4].price
          }
        ],
        supplierId: createdSuppliers[2]._id,
        status: 'processing',
        notes: 'Audio equipment order'
      }
    ];

    // Create orders one by one to trigger pre-save hook
    const createdOrders = [];
    for (let orderInfo of orderData) {
      const order = new Order(orderInfo);
      await order.save();
      createdOrders.push(order);
    }
    
    console.log(`✅ Added ${createdOrders.length} orders`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Products: ${createdProducts.length}`);
    console.log(`   Suppliers: ${createdSuppliers.length}`);
    console.log(`   Orders: ${createdOrders.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
