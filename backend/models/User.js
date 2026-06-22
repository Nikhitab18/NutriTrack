const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true
    },
    password: {
        type: String,
        required: [true, 'Please add a password']
    },
    age: {
        type: Number,
        default: null
    },
    weight: {
        type: Number,
        default: null
    },
    goal: {
        type: String,
        enum: [
            'weight_loss', 
            'fat_loss', 
            'muscle_gain', 
            'weight_gain', 
            'maintain', 
            'improve_fitness', 
            'balanced_diet', 
            'high_protein_diet'
        ],
        default: 'maintain'
    },
    targetCalories: {
        type: Number,
        default: 2000
    },
    isAdmin: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
