import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../services/AuthContext';
import { FaHeartbeat, FaSignOutAlt, FaUserCircle, FaUtensils, FaChartPie, FaDatabase } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const onLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  const navLinkClass = (path) => {
    return `px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${
      location.pathname === path 
        ? 'text-emerald-600 bg-emerald-50' 
        : 'text-gray-600 hover:text-emerald-500 hover:bg-gray-50'
    }`;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-emerald-500 text-white p-2 rounded-lg group-hover:bg-emerald-600 transition-colors">
                <FaHeartbeat className="text-xl" />
              </div>
              <span className="font-bold text-xl text-gray-800 tracking-tight">Nutri<span className="text-emerald-500">Assist</span></span>
            </Link>
          </div>

          <nav className="hidden md:flex space-x-4">
            {user && (
              <>
                <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                  <FaChartPie /> Dashboard
                </Link>
                <Link to="/tracker" className={navLinkClass('/tracker')}>
                  <FaUtensils /> Meals
                </Link>
                <Link to="/profile" className={navLinkClass('/profile')}>
                  <FaUserCircle /> Profile
                </Link>
                {user.isAdmin && (
                  <Link to="/admin/foods" className={navLinkClass('/admin/foods')}>
                    <FaDatabase /> Food Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            {user ? (
              <button
                onClick={onLogout}
                className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors px-3 py-2 rounded-md text-sm font-medium"
              >
                <FaSignOutAlt />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-emerald-500 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
