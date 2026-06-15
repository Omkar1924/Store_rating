import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching admin stats:', err);
        setError('Failed to fetch dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  if (loading) {
    return (
      <div className="container mt-4">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4" id="admin-dashboard-title">System Admin Dashboard</h2>

      {error && (
        <div className="alert alert-danger rounded-0" role="alert" id="admin-dashboard-error">
          {error}
        </div>
      )}

      {/* Nav Menu */}
      <div className="mb-4 p-3 bg-light border">
        <div className="row">
          <div className="col-12 d-flex gap-2">
            <Link className="btn btn-outline-dark btn-sm rounded-0" to="/admin/users" id="nav-manage-users">Manage Users</Link>
            <Link className="btn btn-outline-dark btn-sm rounded-0" to="/admin/users/add" id="nav-add-user">Add User</Link>
            <Link className="btn btn-outline-dark btn-sm rounded-0" to="/admin/stores" id="nav-manage-stores">Manage Stores</Link>
            <Link className="btn btn-outline-dark btn-sm rounded-0" to="/admin/stores/add" id="nav-add-store">Add Store</Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="row text-center mb-4">
        <div className="col-md-4 mb-3">
          <div className="card rounded-0 border-dark">
            <div className="card-body">
              <h5 className="card-title">Total Users</h5>
              <h1 className="card-text display-4" id="stat-total-users">{stats.totalUsers}</h1>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card rounded-0 border-dark">
            <div className="card-body">
              <h5 className="card-title">Total Stores</h5>
              <h1 className="card-text display-4" id="stat-total-stores">{stats.totalStores}</h1>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card rounded-0 border-dark">
            <div className="card-body">
              <h5 className="card-title">Total Ratings</h5>
              <h1 className="card-text display-4" id="stat-total-ratings">{stats.totalRatings}</h1>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
