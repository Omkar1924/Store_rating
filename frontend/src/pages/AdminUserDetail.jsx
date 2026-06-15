import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminUserDetail = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(response.data);
      } catch (err) {
        console.error('Error fetching user detail:', err);
        setError('Failed to load user details.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetail();
  }, [id, token]);

  if (loading) {
    return (
      <div className="container mt-4">
        <p>Loading user details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger rounded-0" role="alert" id="user-detail-error">
          {error}
        </div>
        <Link className="btn btn-outline-dark rounded-0" to="/admin/users">Back to User List</Link>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>User Details</h2>
        <Link className="btn btn-sm btn-outline-dark rounded-0" to="/admin/users">Back to User List</Link>
      </div>

      <div className="card rounded-0">
        <div className="card-header bg-light rounded-0">
          <h4 className="mb-0">{user.name}</h4>
        </div>
        <div className="card-body">
          <table className="table table-bordered mb-0" id="user-details-table">
            <tbody>
              <tr>
                <th style={{ width: '30%' }}>User ID</th>
                <td id="detail-user-id">{user.id}</td>
              </tr>
              <tr>
                <th>Email Address</th>
                <td id="detail-user-email">{user.email}</td>
              </tr>
              <tr>
                <th>Physical Address</th>
                <td id="detail-user-address">{user.address}</td>
              </tr>
              <tr>
                <th>Account Role</th>
                <td id="detail-user-role">{user.role}</td>
              </tr>
              <tr>
                <th>Created At</th>
                <td id="detail-user-created-at">{new Date(user.created_at).toLocaleString()}</td>
              </tr>
              {user.role === 'store_owner' && (
                <>
                  <tr>
                    <th>Owned Store</th>
                    <td id="detail-store-name">
                      {user.store ? user.store.store_name : 'No Store Assigned'}
                    </td>
                  </tr>
                  <tr>
                    <th>Store Average Rating</th>
                    <td id="detail-store-rating">
                      {user.store ? `${user.avg_rating} / 5` : 'N/A'}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetail;
