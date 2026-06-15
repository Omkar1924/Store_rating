import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { validatePassword, validateFormFields } from '../utils/validation';

const AdminUserAdd = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'normal_user',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');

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

    if (!formData.role) {
      formErrors.role = 'Role is required';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/users', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg(response.data.message);
      // Reset form
      setFormData({
        name: '',
        email: '',
        address: '',
        password: '',
        role: 'normal_user',
      });
      // Redirect after short delay
      setTimeout(() => {
        navigate('/admin/users');
      }, 1500);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.error) {
        setServerError(err.response.data.error);
      } else {
        setServerError('Failed to create user. Please try again.');
      }
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Add New User</h2>
        <Link className="btn btn-sm btn-outline-dark rounded-0" to="/admin/users">Back to User List</Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card rounded-0">
            <div className="card-header bg-light rounded-0">
              <h4 className="mb-0">User Account Information</h4>
            </div>
            <div className="card-body">
              {serverError && (
                <div className="alert alert-danger rounded-0" role="alert" id="add-user-server-error">
                  {serverError}
                </div>
              )}
              {successMsg && (
                <div className="alert alert-success rounded-0" role="alert" id="add-user-success">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} id="add-user-form">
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
                  <small className="form-text text-muted">Must be between 20 and 60 characters.</small>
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

                <div className="mb-3">
                  <label htmlFor="role" className="form-label">User Role</label>
                  <select
                    name="role"
                    id="role"
                    className={`form-select rounded-0 ${errors.role ? 'is-invalid' : ''}`}
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="normal_user">Normal User</option>
                    <option value="store_owner">Store Owner</option>
                    <option value="system_admin">System Admin</option>
                  </select>
                  {errors.role && (
                    <div className="invalid-feedback" id="role-error">
                      {errors.role}
                    </div>
                  )}
                </div>

                <div className="d-grid">
                  <button type="submit" className="btn btn-primary rounded-0" id="add-user-submit-btn">
                    Create User
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserAdd;
