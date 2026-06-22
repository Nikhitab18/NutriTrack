import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaTrash, FaEdit, FaPlus, FaTimes, FaGlobe, FaUser } from 'react-icons/fa';
import api from '../services/api';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const AdminFoods = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentFood, setCurrentFood] = useState(null);

  const fetchFoods = async () => {
    try {
      const res = await api.get('foods');
      setFoods(res.data);
    } catch (error) {
      toast.error('Failed to fetch foods');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  const formik = useFormik({
    initialValues: {
      name: '',
      unit_name: '100g',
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
        if (currentFood) {
          await api.put(`foods/${currentFood._id}`, values);
          toast.success('Food updated successfully');
        } else {
          await api.post('foods', values);
          toast.success('Food created successfully');
        }
        closeModal();
        fetchFoods();
        resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Action failed');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const openModal = (food = null) => {
    setCurrentFood(food);
    if (food) {
      formik.setValues({
        name: food.name,
        unit_name: food.unit_name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats
      });
    } else {
      formik.resetForm();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentFood(null);
    formik.resetForm();
  };

  const deleteFood = async (id) => {
    if (window.confirm('Are you sure you want to delete this food item globally?')) {
      try {
        await api.delete(`foods/${id}`);
        toast.success('Food deleted');
        fetchFoods();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete food');
      }
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Food Database Admin</h1>
          <p className="text-gray-500">Manage global system foods</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <FaPlus /> Add New Food
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-sm text-gray-500 uppercase">
              <th className="p-4 font-medium">Food Name</th>
              <th className="p-4 font-medium">Unit</th>
              <th className="p-4 font-medium">Calories</th>
              <th className="p-4 font-medium">Macros (P/C/F)</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {foods.map(food => (
              <tr key={food._id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-gray-800">{food.name}</td>
                <td className="p-4 text-gray-600 text-sm">{food.unit_name}</td>
                <td className="p-4 text-emerald-600 font-semibold">{food.calories} kcal</td>
                <td className="p-4 text-gray-500 text-sm">
                  {food.protein}g / {food.carbs}g / {food.fats}g
                </td>
                <td className="p-4">
                  {food.isGlobal ? (
                    <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                      <FaGlobe /> Global
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-semibold">
                      <FaUser /> Custom
                    </span>
                  )}
                </td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => openModal(food)} className="text-blue-500 hover:text-blue-700 p-2">
                    <FaEdit />
                  </button>
                  <button onClick={() => deleteFood(food._id)} className="text-red-500 hover:text-red-700 p-2">
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Admin Food Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{currentFood ? 'Edit Food Item' : 'Add New Food Item'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            <form onSubmit={formik.handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Food Name (e.g. Dosa)</label>
                <input
                  type="text"
                  name="name"
                  className={`input-field ${formik.touched.name && formik.errors.name ? 'border-red-500 ring-red-500' : ''}`}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.name}
                />
                {formik.touched.name && formik.errors.name && (
                  <div className="text-red-500 text-xs mt-1">{formik.errors.name}</div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit Name</label>
                  <input
                    type="text"
                    name="unit_name"
                    placeholder="e.g. 100g, 1 piece"
                    className={`input-field ${formik.touched.unit_name && formik.errors.unit_name ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.unit_name}
                  />
                  {formik.touched.unit_name && formik.errors.unit_name && (
                    <div className="text-red-500 text-xs mt-1">{formik.errors.unit_name}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                  <input
                    type="number"
                    name="calories"
                    className={`input-field ${formik.touched.calories && formik.errors.calories ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.calories}
                  />
                  {formik.touched.calories && formik.errors.calories && (
                    <div className="text-red-500 text-xs mt-1">{formik.errors.calories}</div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Protein (g)</label>
                  <input
                    type="number"
                    name="protein"
                    className={`input-field ${formik.touched.protein && formik.errors.protein ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.protein}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    name="carbs"
                    className={`input-field ${formik.touched.carbs && formik.errors.carbs ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.carbs}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fats (g)</label>
                  <input
                    type="number"
                    name="fats"
                    className={`input-field ${formik.touched.fats && formik.errors.fats ? 'border-red-500 ring-red-500' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.fats}
                  />
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={closeModal} className="flex-1 btn-secondary py-3">
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 btn-primary py-3 disabled:opacity-50"
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? 'Saving...' : currentFood ? 'Update Food' : 'Save Food'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoods;
