import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUserPlus } from 'react-icons/fa';
import { AuthContext } from '../services/AuthContext';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      age: '',
      weight: '',
      goal: 'maintain'
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      email: Yup.string().email('Invalid email address').required('Email is required'),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm password is required'),
      age: Yup.number().positive().integer().nullable(),
      weight: Yup.number().positive().nullable(),
      goal: Yup.string().oneOf([
        'weight_loss', 
        'fat_loss', 
        'muscle_gain', 
        'weight_gain', 
        'maintain', 
        'improve_fitness', 
        'balanced_diet', 
        'high_protein_diet'
      ])
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await register(values.name, values.email, values.password, values.age, values.weight, values.goal);
        toast.success('Registration successful!');
        navigate('/dashboard');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Registration failed');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="flex items-center justify-center min-h-[80vh] py-12">
      <div className="card w-full max-w-lg p-8">
        <div className="text-center mb-8">
          <FaUserPlus className="text-4xl text-emerald-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-500 mt-2">Start your nutrition journey today</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                className={`input-field ${formik.touched.name && formik.errors.name ? 'border-red-500 ring-red-500' : ''}`}
                placeholder="Your name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
              />
              {formik.touched.name && formik.errors.name && (
                <div className="text-red-500 text-xs mt-1">{formik.errors.name}</div>
              )}
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                className={`input-field ${formik.touched.email && formik.errors.email ? 'border-red-500 ring-red-500' : ''}`}
                placeholder="Your email"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
              />
              {formik.touched.email && formik.errors.email && (
                <div className="text-red-500 text-xs mt-1">{formik.errors.email}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                className={`input-field ${formik.touched.password && formik.errors.password ? 'border-red-500 ring-red-500' : ''}`}
                placeholder="Password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
              />
              {formik.touched.password && formik.errors.password && (
                <div className="text-red-500 text-xs mt-1">{formik.errors.password}</div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className={`input-field ${formik.touched.confirmPassword && formik.errors.confirmPassword ? 'border-red-500 ring-red-500' : ''}`}
                placeholder="Confirm password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.confirmPassword}
              />
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <div className="text-red-500 text-xs mt-1">{formik.errors.confirmPassword}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input
                type="number"
                name="age"
                className="input-field"
                placeholder="Optional"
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
                placeholder="Optional"
                onChange={formik.handleChange}
                value={formik.values.weight}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Goal</label>
              <select
                name="goal"
                className="input-field px-2"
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

          <button 
            type="submit" 
            className="btn-primary w-full py-3 mt-6 disabled:opacity-50"
            disabled={formik.isSubmitting}
          >
            {formik.isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-emerald-500 font-semibold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
