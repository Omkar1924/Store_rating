import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { validatePassword } from '../utils/validation';

const UpdatePassword = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');

    const formErrors = {};
    if (!formData.currentPassword) {
      formErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      formErrors.newPassword = 'New password is required';
    } else if (!validatePassword(formData.newPassword)) {
      formErrors.newPassword = 'Password must be 8-16 characters, contain at least one uppercase letter and one special character';
    }

    if (formData.newPassword !== formData.confirmPassword) {
      formErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.put(
        (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/password',
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccessMsg(response.data.message || 'Password updated successfully!');
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      // Redirect user back to dashboard after brief delay
      setTimeout(() => {
        if (user.role === 'store_owner') {
          navigate('/owner/dashboard');
        } else {
          navigate('/stores');
        }
      }, 1500);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.error) {
        setServerError(err.response.data.error);
      } else {
        setServerError('Failed to update password. Please check your credentials and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card rounded-0">
            <div className="card-header bg-light rounded-0">
              <h3 className="mb-0">Change Password</h3>
            </div>
            <div className="card-body">
              {serverError && (
                <div className="alert alert-danger rounded-0" role="alert" id="password-server-error">
                  {serverError}
                </div>
              )}
              {successMsg && (
                <div className="alert alert-success rounded-0" role="alert" id="password-success">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} id="update-password-form">
                <div className="mb-3">
                  <label htmlFor="currentPassword" className="form-label">Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    id="currentPassword"
                    className={`form-control rounded-0 ${errors.currentPassword ? 'is-invalid' : ''}`}
                    value={formData.currentPassword}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  {errors.currentPassword && (
                    <div className="invalid-feedback" id="currentPassword-error">
                      {errors.currentPassword}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="newPassword" className="form-label">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    id="newPassword"
                    className={`form-control rounded-0 ${errors.newPassword ? 'is-invalid' : ''}`}
                    value={formData.newPassword}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  {errors.newPassword && (
                    <div className="invalid-feedback" id="newPassword-error">
                      {errors.newPassword}
                    </div>
                  )}
                  <small className="form-text text-muted">Must be 8-16 characters, 1+ uppercase letter, 1+ special character.</small>
                </div>

                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    id="confirmPassword"
                    className={`form-control rounded-0 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback" id="confirmPassword-error">
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary rounded-0"
                    disabled={submitting}
                    id="password-submit-btn"
                  >
                    Update Password
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-0"
                    onClick={() => {
                      if (user.role === 'store_owner') {
                        navigate('/owner/dashboard');
                      } else {
                        navigate('/stores');
                      }
                    }}
                    disabled={submitting}
                    id="password-cancel-btn"
                  >
                    Cancel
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

export default UpdatePassword;
