import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const StoreOwnerDashboard = () => {
  const { token } = useContext(AuthContext);
  const [data, setData] = useState({
    store: null,
    avgRating: 0,
    ratings: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sorting state for the ratings list table
  const [sort, setSort] = useState({
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/owner/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          sortBy: sort.sortBy,
          sortOrder: sort.sortOrder,
        },
      });
      setData(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching owner dashboard details:', err);
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [sort, token]);

  const handleSort = (column) => {
    setSort((prev) => {
      const isSameColumn = prev.sortBy === column;
      const nextOrder = isSameColumn && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC';
      return {
        sortBy: column,
        sortOrder: nextOrder,
      };
    });
  };

  const renderSortIndicator = (column) => {
    if (sort.sortBy !== column) return null;
    return sort.sortOrder === 'ASC' ? ' ▲' : ' ▼';
  };

  if (loading && !data.store) {
    return (
      <div className="container mt-4">
        <p>Loading owner dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Store Owner Dashboard</h2>

      {error && (
        <div className="alert alert-danger rounded-0" role="alert" id="owner-dashboard-error">
          {error}
        </div>
      )}

      {!data.store ? (
        <div className="alert alert-warning rounded-0" role="alert" id="no-store-warning">
          <h4>No Store Assigned</h4>
          <p>You currently do not own any registered stores. Please contact the administrator to assign a store to your account.</p>
        </div>
      ) : (
        <div>
          {/* Store Info & Avg Rating Display */}
          <div className="card rounded-0 mb-4 border-dark">
            <div className="card-header bg-light rounded-0">
              <h3 className="mb-0">{data.store.name}</h3>
            </div>
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <p className="mb-1"><strong>Store Email:</strong> {data.store.email}</p>
                  <p className="mb-0"><strong>Store Address:</strong> {data.store.address}</p>
                </div>
                <div className="col-md-4 text-center border-start">
                  <h5 className="text-muted mb-1">Average Store Rating</h5>
                  <h1 className="display-4 text-primary" id="owner-store-avg-rating">
                    {data.avgRating > 0 ? `${data.avgRating} / 5` : 'N/A'}
                  </h1>
                  <small className="text-muted">Based on {data.ratings.length} user reviews</small>
                </div>
              </div>
            </div>
          </div>

          {/* User Ratings Table */}
          <h4>User Submissions</h4>
          <div className="table-responsive">
            <table className="table table-bordered table-striped" id="owner-ratings-table">
              <thead className="table-light">
                <tr>
                  <th
                    onClick={() => handleSort('user_name')}
                    style={{ cursor: 'pointer' }}
                    id="th-sort-owner-user-name"
                  >
                    User Name{renderSortIndicator('user_name')}
                  </th>
                  <th
                    onClick={() => handleSort('user_email')}
                    style={{ cursor: 'pointer' }}
                    id="th-sort-owner-user-email"
                  >
                    User Email{renderSortIndicator('user_email')}
                  </th>
                  <th
                    onClick={() => handleSort('rating')}
                    style={{ cursor: 'pointer' }}
                    id="th-sort-owner-rating"
                  >
                    Submitted Rating{renderSortIndicator('rating')}
                  </th>
                  <th
                    onClick={() => handleSort('created_at')}
                    style={{ cursor: 'pointer' }}
                    id="th-sort-owner-date"
                  >
                    Submission Date{renderSortIndicator('created_at')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.ratings.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center">No reviews submitted yet for your store.</td>
                  </tr>
                ) : (
                  data.ratings.map((r) => (
                    <tr key={r.id} className="rating-row">
                      <td>{r.user_name}</td>
                      <td>{r.user_email}</td>
                      <td>{r.rating} / 5</td>
                      <td>{new Date(r.created_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreOwnerDashboard;
