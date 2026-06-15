import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { token, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand navbar-light bg-light border-bottom mb-4">
      <div className="container">
        <span className="navbar-brand mb-0 h1" id="nav-app-title">
          Store Rating Platform
        </span>
        {token && user && (
          <div className="navbar-nav ms-auto align-items-center">
            <span className="nav-item nav-link text-dark me-3" id="nav-user-info">
              {user.name} ({user.role})
            </span>
            {(user.role === 'normal_user' || user.role === 'store_owner') && (
              <Link className="btn btn-sm btn-outline-secondary me-2" to="/password" id="nav-change-password">
                Change Password
              </Link>
            )}
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={handleLogout}
              id="nav-logout-button"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
