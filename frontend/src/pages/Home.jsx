import React from 'react';
import { Link } from 'react-router-dom';
import { FaAppleAlt, FaChartLine, FaCheckCircle } from 'react-icons/fa';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <div className="max-w-3xl space-y-8">
        <div className="bg-emerald-100 p-6 rounded-full inline-block mb-4">
          <FaAppleAlt className="text-6xl text-emerald-500" />
        </div>
        
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
          Nutrition <span className="text-emerald-500">Assistant</span>
        </h1>
        
        <p className="text-2xl text-gray-600 font-light">
          "Track your meals. Improve your health."
        </p>

        <div className="flex gap-4 justify-center pt-8">
          <Link to="/register" className="btn-primary text-lg px-8 py-3">
            Start Tracking Free
          </Link>
          <Link to="/login" className="btn-secondary text-lg px-8 py-3">
            Login
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8 pt-16 text-left">
          <div className="card p-6 border-l-4 border-l-emerald-500">
            <FaCheckCircle className="text-3xl text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Meal Tracking</h3>
            <p className="text-gray-600">Easily log your breakfast, lunch, dinner, and snacks. Keep a close eye on your daily intake.</p>
          </div>
          <div className="card p-6 border-l-4 border-l-emerald-500">
            <FaChartLine className="text-3xl text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Nutrition Insights</h3>
            <p className="text-gray-600">Understand your macros. Track your protein, carbs, and fats to hit your fitness goals.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
