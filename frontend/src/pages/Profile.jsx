import React, { useContext, useState } from 'react';
import { AuthContext } from '../services/AuthContext';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import api from '../services/api';
import { FaUserCircle } from 'react-icons/fa';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);

  const formik = useFormik({
    initialValues: {
      name: user?.name || '',
      age: user?.age || '',
      weight: user?.weight || '',
      goal: user?.goal || 'maintain',
      targetCalories: user?.targetCalories || 2000,
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      age: Yup.number().positive().integer().nullable(),
      weight: Yup.number().positive().nullable(),
      targetCalories: Yup.number().positive().integer().required('Target calories required'),
      goal: Yup.string().oneOf([
        'weight_loss', 
        'fat_loss', 
        'muscle_gain', 
        'weight_gain', 
        'maintain', 
        'improve_fitness', 
        'balanced_diet', 
        'high_protein_diet'
      ]),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const response = await api.put('auth/profile', values);
        // Update local storage context
        localStorage.setItem('user', JSON.stringify(response.data));
        // Force a reload to update context (in a real app, update context state directly)
        window.location.reload(); 
        toast.success('Goal updated! Your calorie target has been adjusted.');
        setIsEditing(false);
      } catch (error) {
        toast.error('Failed to update profile');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const getGoalLabel = (goalValue) => {
    const goals = {
      weight_loss: 'Weight Loss',
      fat_loss: 'Fat Loss',
      muscle_gain: 'Muscle Gain',
      weight_gain: 'Weight Gain',
      maintain: 'Maintain',
      improve_fitness: 'Improve Fitness',
      balanced_diet: 'Balanced Diet',
      high_protein_diet: 'High Protein'
    };
    return goals[goalValue] || goalValue || 'Not set';
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="card overflow-hidden">
        <div className="bg-emerald-500 p-8 text-center text-white">
          <FaUserCircle className="text-6xl mx-auto mb-4 opacity-90" />
          <h1 className="text-3xl font-bold">{user?.name}</h1>
          <p className="opacity-80">{user?.email}</p>
        </div>
        
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Your Goals & Details</h2>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="btn-secondary text-sm">
                Edit Profile
              </button>
            )}
          </div>

          {!isEditing ? (
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500 text-sm">Age</p>
                <p className="text-lg font-bold text-gray-800">{user?.age || 'Not set'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500 text-sm">Weight</p>
                <p className="text-lg font-bold text-gray-800">{user?.weight ? `${user.weight} kg` : 'Not set'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500 text-sm">Current Goal</p>
                <p className="text-lg font-bold text-emerald-600">{getGoalLabel(user?.goal)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500 text-sm">Target Calories</p>
                <p className="text-lg font-bold text-gray-800">{user?.targetCalories || 2000} kcal/day</p>
              </div>
            </div>
          ) : (
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  className="input-field"
                  onChange={formik.handleChange}
                  value={formik.values.name}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input
                    type="number"
                    name="age"
                    className="input-field"
                    onChange={formik.handleChange}
                    value={formik.values.age}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    name="weight"
                    className="input-field"
                    onChange={formik.handleChange}
                    value={formik.values.weight}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Calories</label>
                  <input
                    type="number"
                    name="targetCalories"
                    className="input-field"
                    onChange={formik.handleChange}
                    value={formik.values.targetCalories}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Goal</label>
                  <select
                    name="goal"
                    className="input-field"
                    onChange={formik.handleChange}
                    value={formik.values.goal}
                  >
                    <option value="weight_loss">Weight Loss</option>
                    <option value="fat_loss">Fat Loss</option>
                    <option value="muscle_gain">Muscle Gain</option>
                    <option value="weight_gain">Weight Gain</option>
                    <option value="maintain">Maintain</option>
                    <option value="improve_fitness">Improve Fitness</option>
                    <option value="balanced_diet">Balanced Diet</option>
                    <option value="high_protein_diet">High Protein</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsEditing(false)} className="flex-1 btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={formik.isSubmitting} className="flex-1 btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
