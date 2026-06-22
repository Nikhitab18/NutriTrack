const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { registerUser, loginUser, updateProfile } = require('../controllers/authController');
const { validate } = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');

// Validation rules
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('age').optional().isNumeric().withMessage('Age must be a number'),
    body('weight').optional().isNumeric().withMessage('Weight must be a number')
];

const loginValidation = [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').notEmpty().withMessage('Password is required')
];

router.post('/register', registerValidation, validate, registerUser);
router.post('/login', loginValidation, validate, loginUser);
router.put('/profile', protect, updateProfile);

module.exports = router;
