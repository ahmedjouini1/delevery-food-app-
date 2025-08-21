const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Product = require('../models/Product');

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@tunistaste.com',
    password: 'admin123',
    phone: '21612345678',
    address: {
      street: '123 Admin Street',
      city: 'Tunis',
      postalCode: '1000',
      country: 'Tunisia'
    },
    role: 'admin',
    isEmailVerified: true
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    phone: '21687654321',
    address: {
      street: '456 Customer Avenue',
      city: 'Sfax',
      postalCode: '3000',
      country: 'Tunisia'
    },
    role: 'user',
    isEmailVerified: true
  }
];

const sampleProducts = [
  {
    name: 'Couscous Royal',
    description: 'Traditional Tunisian couscous with lamb, chicken, and vegetables',
    price: 18.50,
    category: 'main-course',
    image: 'couscous-royal.jpg',
    ingredients: ['couscous', 'lamb', 'chicken', 'carrots', 'zucchini', 'chickpeas'],
    preparationTime: 45,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: 'medium',
    stock: 50,
    isAvailable: true,
    isFeatured: true,
    nutritionalInfo: {
      calories: 520,
      protein: 35,
      carbs: 45,
      fat: 18,
      fiber: 8
    }
  },
  {
    name: 'Brik à l\'oeuf',
    description: 'Crispy pastry filled with egg, tuna, and herbs',
    price: 8.00,
    category: 'appetizer',
    image: 'brik-oeuf.jpg',
    ingredients: ['phyllo pastry', 'egg', 'tuna', 'parsley', 'capers'],
    preparationTime: 15,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: 'mild',
    stock: 30,
    isAvailable: true,
    isFeatured: true,
    nutritionalInfo: {
      calories: 280,
      protein: 15,
      carbs: 20,
      fat: 16,
      fiber: 2
    }
  },
  {
    name: 'Tajine Malsouka',
    description: 'Layered pastry with meat and vegetables',
    price: 15.00,
    category: 'main-course',
    image: 'tajine-malsouka.jpg',
    ingredients: ['malsouka pastry', 'ground meat', 'onions', 'cheese', 'eggs'],
    preparationTime: 35,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: 'medium',
    stock: 25,
    isAvailable: true,
    isFeatured: false,
    nutritionalInfo: {
      calories: 420,
      protein: 25,
      carbs: 30,
      fat: 22,
      fiber: 4
    }
  },
  {
    name: 'Salade Mechouia',
    description: 'Grilled vegetable salad with peppers, tomatoes, and onions',
    price: 12.00,
    category: 'salad',
    image: 'salade-mechouia.jpg',
    ingredients: ['grilled peppers', 'tomatoes', 'onions', 'olive oil', 'garlic'],
    preparationTime: 20,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: 'mild',
    stock: 40,
    isAvailable: true,
    isFeatured: false,
    nutritionalInfo: {
      calories: 150,
      protein: 3,
      carbs: 12,
      fat: 10,
      fiber: 6
    }
  },
  {
    name: 'Makroudh',
    description: 'Traditional semolina pastry filled with dates',
    price: 6.50,
    category: 'dessert',
    image: 'makroudh.jpg',
    ingredients: ['semolina', 'dates', 'honey', 'orange blossom water'],
    preparationTime: 25,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: 'mild',
    stock: 60,
    isAvailable: true,
    isFeatured: true,
    nutritionalInfo: {
      calories: 220,
      protein: 4,
      carbs: 45,
      fat: 3,
      fiber: 5
    }
  },
  {
    name: 'Thé à la Menthe',
    description: 'Traditional mint tea served hot',
    price: 4.00,
    category: 'beverage',
    image: 'the-menthe.jpg',
    ingredients: ['green tea', 'fresh mint', 'sugar'],
    preparationTime: 5,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: 'mild',
    stock: 100,
    isAvailable: true,
    isFeatured: false,
    nutritionalInfo: {
      calories: 25,
      protein: 0,
      carbs: 6,
      fat: 0,
      fiber: 0
    }
  },
  {
    name: 'Pizza Tunisienne',
    description: 'Pizza with harissa, olives, and local cheese',
    price: 16.00,
    category: 'pizza',
    image: 'pizza-tunisienne.jpg',
    ingredients: ['pizza dough', 'harissa', 'olives', 'local cheese', 'tomatoes'],
    preparationTime: 20,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: 'hot',
    stock: 35,
    isAvailable: true,
    isFeatured: true,
    nutritionalInfo: {
      calories: 380,
      protein: 18,
      carbs: 42,
      fat: 16,
      fiber: 3
    }
  },
  {
    name: 'Sandwich Tunisien',
    description: 'Traditional sandwich with tuna, harissa, and vegetables',
    price: 9.50,
    category: 'sandwich',
    image: 'sandwich-tunisien.jpg',
    ingredients: ['bread', 'tuna', 'harissa', 'tomatoes', 'olives', 'eggs'],
    preparationTime: 10,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: 'medium',
    stock: 45,
    isAvailable: true,
    isFeatured: false,
    nutritionalInfo: {
      calories: 320,
      protein: 20,
      carbs: 35,
      fat: 12,
      fiber: 4
    }
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tunistaste', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user first
    const adminUser = await User.create(sampleUsers[0]);
    console.log('👤 Created admin user');

    // Create regular user
    const regularUser = await User.create(sampleUsers[1]);
    console.log('👤 Created regular user');

    // Create products with admin as creator
    const productsWithCreator = sampleProducts.map(product => ({
      ...product,
      createdBy: adminUser._id
    }));

    await Product.insertMany(productsWithCreator);
    console.log('🍽️  Created sample products');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${sampleUsers.length}`);
    console.log(`   Products: ${sampleProducts.length}`);
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@tunistaste.com / admin123');
    console.log('   User: john@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleUsers, sampleProducts };
