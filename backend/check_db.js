const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Food = require('./models/Food');

dotenv.config();

const checkFoods = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const foods = await Food.find({ name: /bir/i });
        console.log('Foods found matching "bir":');
        console.log(JSON.stringify(foods, null, 2));
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkFoods();
