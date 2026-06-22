const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Food = require('./models/Food');

dotenv.config();

const deleteFood = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const result = await Food.deleteOne({ name: 'Biriyani', isGlobal: false });
        console.log('Delete result:', result);
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

deleteFood();
