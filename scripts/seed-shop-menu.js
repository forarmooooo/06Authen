const mongoose = require('mongoose');

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/shop';

  await mongoose.connect(uri).catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  });

  const menuSchema = new mongoose.Schema({
    name: String,
    price: Number,
    category: String,
    available: { type: Boolean, default: true },
    description: String,
  });

  const Menu = mongoose.model('Menu', menuSchema, 'menu');

  const sample = [
    { name: 'Americano', price: 60, category: 'drinks', description: 'Hot black coffee' },
    { name: 'Latte', price: 80, category: 'drinks', description: 'Milk coffee' },
    { name: 'Cheeseburger', price: 120, category: 'food', description: 'Beef burger with cheese' },
    { name: 'Fries', price: 45, category: 'food', description: 'Crispy fries' }
  ];

  try {
    // Insert sample documents; skip duplicates by name
    for (const item of sample) {
      await Menu.updateOne({ name: item.name }, { $set: item }, { upsert: true });
    }

    const count = await Menu.countDocuments();
    console.log(`Seed complete — collection 'menu' has ${count} documents (db: ${mongoose.connection.name}).`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
