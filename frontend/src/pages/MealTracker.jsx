import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaTrash, FaEdit, FaPlus, FaTimes, FaSearch, FaUtensils } from 'react-icons/fa';
import Select from 'react-select';
import api from '../services/api';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const MealTracker = () => {
  const [meals, setMeals] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCustomFoodModal, setShowCustomFoodModal] = useState(false);
  const [currentMeal, setCurrentMeal] = useState(null);

  const fetchData = async () => {
    try {
      const [mealsRes, foodsRes] = await Promise.all([
        api.get('meals'),
        api.get('foods')
      ]);
      setMeals(mealsRes.data);
      setFoods(foodsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formik = useFormik({
    initialValues: {
      foodItemId: '',
      quantity: 1,
      mealType: 'Breakfast'
    },
    validationSchema: Yup.object({
      foodItemId: Yup.string().required('Please select a food item'),
      quantity: Yup.number().typeError('Must be a number').positive('Must be positive').required('Quantity is required'),
      mealType: Yup.string().oneOf(['Breakfast', 'Lunch', 'Dinner', 'Snack'])
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        if (currentMeal) {
          await api.put(`meals/${currentMeal._id}`, values);
          toast.success('Meal updated successfully');
        } else {
          await api.post('meals', values);
          toast.success('Meal logged successfully');
        }
        closeModal();
        fetchData();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Action failed');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const customFoodFormik = useFormik({
    initialValues: {
      name: '',
      unit_name: '1 serving',
      calories: '',
      protein: '',
      carbs: '',
      fats: ''
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Food name is required'),
      unit_name: Yup.string().required('Unit name is required'),
      calories: Yup.number().typeError('Must be a number').positive('Must be positive').required('Required'),
      protein: Yup.number().typeError('Must be a number').min(0, 'Min 0').required('Required'),
      carbs: Yup.number().typeError('Must be a number').min(0, 'Min 0').required('Required'),
      fats: Yup.number().typeError('Must be a number').min(0, 'Min 0').required('Required'),
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const res = await api.post('foods', values);
        toast.success('Custom food added successfully');
        await fetchData(); // Refresh foods list
        // Automatically select the new food in the meal form
        formik.setFieldValue('foodItemId', res.data._id);
        setShowCustomFoodModal(false);
        resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to add custom food');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const openModal = (meal = null) => {
    setCurrentMeal(meal);
    if (meal) {
      formik.setValues({
        foodItemId: meal.foodItemId || '',
        quantity: meal.quantity || 1,
        mealType: meal.mealType || 'Breakfast'
      });
    } else {
      formik.resetForm();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentMeal(null);
    formik.resetForm();
  };

  const deleteMeal = async (id) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      try {
        await api.delete(`meals/${id}`);
        toast.success('Meal deleted');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete meal');
      }
    }
  };

  // Convert foods array to react-select options format
  const foodOptions = foods.map(food => ({
    value: food._id,
    label: `${food.name} (${food.unit_name}) - ${food.calories} kcal`,
    foodData: food
  }));

  // Group meals by mealType
  const groupedMeals = meals.reduce((acc, meal) => {
    const type = meal.mealType || 'Snack';
    if (!acc[type]) acc[type] = [];
    acc[type].push(meal);
    return acc;
  }, {});

  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Meal Tracker</h1>
          <p className="text-gray-500">Log and manage your daily meals</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2 shadow-lg">
          <FaPlus /> Log New Meal
        </button>
      </div>

      {meals.length === 0 ? (
        <div className="text-center bg-white rounded-2xl shadow-sm border border-gray-100 p-16">
          <div className="bg-emerald-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaUtensils className="text-emerald-500 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No meals added today</h2>
          <p className="text-gray-500 text-lg mb-8">Start tracking your diet to reach your fitness goals!</p>
          <button onClick={() => openModal()} className="btn-primary inline-flex items-center gap-2 px-8 py-3">
            <FaPlus /> Start Tracking
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {mealTypes.map(type => groupedMeals[type] && (
            <div key={type} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                {type}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupedMeals[type].map(meal => (
                  <div key={meal._id} className="card p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-bold text-gray-800 capitalize">{meal.name}</h3>
                        <span className="bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full text-sm font-bold">
                          {meal.calories} kcal
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 mb-6">
                        <div className="bg-blue-50 p-2 rounded-lg text-center">
                          <p className="text-[10px] text-blue-500 font-bold uppercase">Protein</p>
                          <p className="text-sm font-bold text-blue-700">{meal.protein}g</p>
                        </div>
                        <div className="bg-yellow-50 p-2 rounded-lg text-center">
                          <p className="text-[10px] text-yellow-600 font-bold uppercase">Carbs</p>
                          <p className="text-sm font-bold text-yellow-700">{meal.carbs}g</p>
                        </div>
                        <div className="bg-orange-50 p-2 rounded-lg text-center">
                          <p className="text-[10px] text-orange-500 font-bold uppercase">Fats</p>
                          <p className="text-sm font-bold text-orange-700">{meal.fats}g</p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-500 mb-4 flex justify-between">
                        <span>Quantity: <span className="font-semibold text-gray-700">{meal.quantity}</span></span>
                        <span className="text-xs text-gray-400">{new Date(meal.date).toLocaleDateString()}</span>
                      </p>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t border-gray-50">
                      <button 
                        onClick={() => openModal(meal)}
                        className="flex-1 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-medium"
                      >
                        <FaEdit /> Edit
                      </button>
                      <button 
                        onClick={() => deleteMeal(meal._id)}
                        className="flex-1 text-gray-600 hover:text-red-600 hover:bg-red-50 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-medium"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Log Meal Modal */}
      {showModal && !showCustomFoodModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{currentMeal ? 'Edit Meal' : 'Log Meal'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            <form onSubmit={formik.handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Food Item</label>
                <Select
                  className="basic-single"
                  classNamePrefix="select"
                  isSearchable={true}
                  name="foodItemId"
                  options={foodOptions}
                  value={foodOptions.find(option => option.value === formik.values.foodItemId) || null}
                  onChange={(option) => formik.setFieldValue('foodItemId', option ? option.value : '')}
                  placeholder="Type to search foods..."
                  noOptionsMessage={() => "Food not found"}
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor: (formik.touched.foodItemId && formik.errors.foodItemId) ? '#ef4444' : '#d1d5db',
                      borderRadius: '0.5rem',
                      padding: '2px',
                      boxShadow: 'none',
                      '&:hover': {
                        borderColor: '#10b981'
                      }
                    })
                  }}
                />
                {formik.touched.foodItemId && formik.errors.foodItemId && (
                  <div className="text-red-500 text-xs mt-1">{formik.errors.foodItemId}</div>
                )}
                
                <div className="mt-2 text-right">
                  <button 
                    type="button" 
                    onClick={() => setShowCustomFoodModal(true)}
                    className="text-sm text-emerald-600 hover:underline font-medium"
                  >
                    Can't find it? Add Custom Food
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                  <select
                    name="mealType"
                    className="input-field"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.mealType}
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    step="0.1"
                    className={`input-field ${formik.touched.quantity && formik.errors.quantity ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.quantity}
                  />
                  {formik.touched.quantity && formik.errors.quantity && (
                    <div className="text-red-500 text-xs mt-1">{formik.errors.quantity}</div>
                  )}
                </div>
              </div>
              
              {/* Preview calculation */}
              {formik.values.foodItemId && formik.values.quantity && (
                <div className="bg-emerald-50 p-4 rounded-lg mt-4 border border-emerald-100">
                  <p className="text-xs text-emerald-800 font-bold mb-2 uppercase">Estimated Nutrition</p>
                  <div className="flex justify-between text-sm text-emerald-700">
                    {(() => {
                      const food = foods.find(f => f._id === formik.values.foodItemId);
                      if (food) {
                        const q = formik.values.quantity;
                        return (
                          <>
                            <span>Cal: {Math.round(food.calories * q)}</span>
                            <span>Pro: {Math.round(food.protein * q * 10)/10}g</span>
                            <span>Carbs: {Math.round(food.carbs * q * 10)/10}g</span>
                            <span>Fat: {Math.round(food.fats * q * 10)/10}g</span>
                          </>
                        );
                      }
                    })()}
                  </div>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={closeModal} className="flex-1 btn-secondary py-3">
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 btn-primary py-3 disabled:opacity-50"
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? 'Saving...' : currentMeal ? 'Update' : 'Log Meal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Food Modal */}
      {showCustomFoodModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-emerald-50">
              <h2 className="text-xl font-bold text-emerald-800">Add Custom Food</h2>
              <button onClick={() => setShowCustomFoodModal(false)} className="text-emerald-500 hover:text-emerald-700 transition-colors">
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            <form onSubmit={customFoodFormik.handleSubmit} className="p-6 space-y-4">
              <p className="text-sm text-gray-500 mb-4">
                This food will be saved to your personal database for future use.
              </p>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Food Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Mom's Special Curry"
                  className={`input-field ${customFoodFormik.touched.name && customFoodFormik.errors.name ? 'border-red-500 ring-red-500' : ''}`}
                  onChange={customFoodFormik.handleChange}
                  onBlur={customFoodFormik.handleBlur}
                  value={customFoodFormik.values.name}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                  <input
                    type="text"
                    name="unit_name"
                    placeholder="e.g. 1 bowl"
                    className={`input-field ${customFoodFormik.touched.unit_name && customFoodFormik.errors.unit_name ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={customFoodFormik.handleChange}
                    onBlur={customFoodFormik.handleBlur}
                    value={customFoodFormik.values.unit_name}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                  <input
                    type="number"
                    name="calories"
                    className={`input-field ${customFoodFormik.touched.calories && customFoodFormik.errors.calories ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={customFoodFormik.handleChange}
                    onBlur={customFoodFormik.handleBlur}
                    value={customFoodFormik.values.calories}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Protein (g)</label>
                  <input
                    type="number"
                    name="protein"
                    className="input-field"
                    onChange={customFoodFormik.handleChange}
                    value={customFoodFormik.values.protein}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    name="carbs"
                    className="input-field"
                    onChange={customFoodFormik.handleChange}
                    value={customFoodFormik.values.carbs}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fats (g)</label>
                  <input
                    type="number"
                    name="fats"
                    className="input-field"
                    onChange={customFoodFormik.handleChange}
                    value={customFoodFormik.values.fats}
                  />
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowCustomFoodModal(false)} className="flex-1 btn-secondary py-3">
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 btn-primary py-3 disabled:opacity-50"
                  disabled={customFoodFormik.isSubmitting}
                >
                  {customFoodFormik.isSubmitting ? 'Saving...' : 'Save & Select'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealTracker;
