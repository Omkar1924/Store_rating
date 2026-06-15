import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { validateFormFields } from '../utils/validation';

const AdminStoreAdd = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    owner_id: '',
  });

  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchOwners = async () => {
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` },
          params: { role: 'store_owner' },
        });
        setOwners(response.data);
      } catch (err) {
        console.error('Error fetching store owners:', err);
        setServerError('Failed to load store owners list.');
      }
    };

    fetchOwners();
  }, [token]);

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

    // Client-side validation
    const formErrors = validateFormFields({
      name: formData.name,
      email: formData.email,
      address: formData.address,
    });

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // Prepare submit payload (convert owner_id to integer or null)
    const payload = {
      name: formData.name,
      email: formData.email,
      address: formData.address,
      owner_id: formData.owner_id ? parseInt(formData.owner_id, 10) : null,
    };

    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/stores', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg(response.data.message);
      setFormData({
        name: '',
        email: '',
        address: '',
        owner_id: '',
      });
      setTimeout(() => {
        navigate('/admin/stores');
      }, 1500);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.error) {
        setServerError(err.response.data.error);
      } else {
        setServerError('Failed to create store. Please try again.');
      }
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Add New Store</h2>
        <Link className="btn btn-sm btn-outline-dark rounded-0" to="/admin/stores">Back to Store List</Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card rounded-0">
            <div className="card-header bg-light rounded-0">
              <h4 className="mb-0">Store Information</h4>
            </div>
            <div className="card-body">
              {serverError && (
                <div className="alert alert-danger rounded-0" role="alert" id="add-store-server-error">
                  {serverError}
                </div>
              )}
              {successMsg && (
                <div className="alert alert-success rounded-0" role="alert" id="add-store-success">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} id="add-store-form">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Store Name</label>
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
                  <label htmlFor="email" className="form-label">Store Email</label>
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
                  <label htmlFor="address" className="form-label">Store Address</label>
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
                  <label htmlFor="owner_id" className="form-label">Store Owner (Optional)</label>
                  <select
                    name="owner_id"
                    id="owner_id"
                    className={`form-select rounded-0 ${errors.owner_id ? 'is-invalid' : ''}`}
                    value={formData.owner_id}
                    onChange={handleChange}
                  >
                    <option value="">-- No Owner Assigned --</option>
                    {owners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                  {errors.owner_id && (
                    <div className="invalid-feedback" id="owner-error">
                      {errors.owner_id}
                    </div>
                  )}
                </div>

                <div className="d-grid">
                  <button type="submit" className="btn btn-primary rounded-0" id="add-store-submit-btn">
                    Create Store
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

export default AdminStoreAdd;
