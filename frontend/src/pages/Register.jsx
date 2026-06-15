import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { validateEmail, validatePassword, validateFormFields } from '../utils/validation';

const Register = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error when typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // Client-side validations
    const formErrors = validateFormFields({
      name: formData.name,
      email: formData.email,
      address: formData.address,
    });

    if (!formData.password) {
      formErrors.password = 'Password is required';
    } else if (!validatePassword(formData.password)) {
      formErrors.password = 'Password must be 8-16 characters, contain at least one uppercase letter and one special character';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/auth/register', formData);
      const { token, user } = response.data;

      login(token, user);
      navigate('/stores'); // Self-registered normal user is redirected to stores list
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.error) {
        setServerError(err.response.data.error);
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card rounded-0 mb-4">
            <div className="card-header bg-light rounded-0">
              <h3 className="mb-0">Normal User Signup</h3>
            </div>
            <div className="card-body">
              {serverError && (
                <div className="alert alert-danger rounded-0" role="alert" id="register-server-error">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} id="register-form">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    className={`form-control rounded-0 ${errors.name ? 'is-invalid' : ''}`}
                    value={formData.name}
                    onChange={handleChange}
                  />
                  {errors.name && (
                    <div className="invalid-feedback" id="name-error">
                      {errors.name}
                    </div>
                  )}
                  <small className="form-text text-muted">Must less than 60 characters.</small>
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    className={`form-control rounded-0 ${errors.email ? 'is-invalid' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && (
                    <div className="invalid-feedback" id="email-error">
                      {errors.email}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="address" className="form-label">Address</label>
                  <textarea
                    name="address"
                    id="address"
                    rows="3"
                    className={`form-control rounded-0 ${errors.address ? 'is-invalid' : ''}`}
                    value={formData.address}
                    onChange={handleChange}
                  ></textarea>
                  {errors.address && (
                    <div className="invalid-feedback" id="address-error">
                      {errors.address}
                    </div>
                  )}
                  <small className="form-text text-muted">Maximum 400 characters.</small>
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    type="password"
                    name="password"
                    id="password"
                    className={`form-control rounded-0 ${errors.password ? 'is-invalid' : ''}`}
                    value={formData.password}
                    onChange={handleChange}
                  />
                  {errors.password && (
                    <div className="invalid-feedback" id="password-error">
                      {errors.password}
                    </div>
                  )}
                  <small className="form-text text-muted">8-16 characters, 1+ uppercase letter, 1+ special character.</small>
                </div>

                <div className="d-grid mb-3">
                  <button type="submit" className="btn btn-primary rounded-0" id="register-submit-button">
                    Register
                  </button>
                </div>

                <div className="text-center">
                  Already have an account? <Link to="/login" id="register-login-link">Login here</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
