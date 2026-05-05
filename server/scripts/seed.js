require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Table = require('../models/Table');

const seedTables = [
  { name: 'T1', capacity: 2, description: 'Window seat – romantic, great for couples' },
  { name: 'T2', capacity: 2, description: 'Cozy corner booth' },
  { name: 'T3', capacity: 4, description: 'Central dining area' },
  { name: 'T4', capacity: 4, description: 'Near the fireplace' },
  { name: 'T5', capacity: 6, description: 'Large round table – ideal for families' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Seed tables
    await Table.deleteMany({});
    await Table.insertMany(seedTables);
    console.log('Tables seeded');

    // Seed admin user
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@restaurant.com';
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@123456',
        role: 'admin',
      });
      console.log(`Admin user created: ${adminEmail}`);
    } else {
      console.log('Admin user already exists, skipping');
    }

    console.log('Seed complete');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
