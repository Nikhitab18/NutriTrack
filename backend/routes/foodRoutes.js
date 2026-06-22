const express = require('express');
const router = express.Router();
const { getFoods, createFood, updateFood, deleteFood } = require('../controllers/foodController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getFoods)
    .post(protect, createFood);

router.route('/:id')
    .put(protect, updateFood)
    .delete(protect, deleteFood);

module.exports = router;
