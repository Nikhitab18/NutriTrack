const mongoose = require('mongoose');
require('dotenv').config();

const viewDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nutrition-assistant');
    console.log('Connected to MongoDB');

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n--- Collections ---');
    for (const col of collections) {
      const count = await mongoose.connection.db.collection(col.name).countDocuments();
      console.log(`${col.name}: ${count} documents`);
    }

    // Show sample data from each collection
    for (const col of collections) {
      console.log(`\n--- Sample from ${col.name} ---`);
      const sample = await mongoose.connection.db.collection(col.name).find().limit(2).toArray();
      console.log(JSON.stringify(sample, null, 2));
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

viewDatabase();
