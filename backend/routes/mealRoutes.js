const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getMeals, setMeal, updateMeal, deleteMeal } = require('../controllers/mealController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

// Validation rules
const mealValidation = [
    body('foodItemId').notEmpty().withMessage('Food item is required'),
    body('quantity').isNumeric().withMessage('Quantity must be a number'),
    body('mealType').optional().isString()
];

// Add validation to POST and PUT routes
router.route('/')
    .get(protect, getMeals)
    .post(protect, mealValidation, validate, setMeal);

router.route('/:id')
    .put(protect, mealValidation, validate, updateMeal)
    .delete(protect, deleteMeal);

module.exports = router;
