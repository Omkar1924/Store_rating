import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminStores = () => {
  const { token } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters State
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
  });

  // Sorting State
  const [sort, setSort] = useState({
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
      };

      // Remove empty params
      Object.keys(params).forEach((key) => {
        if (!params[key]) delete params[key];
      });

      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setStores(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching stores:', err);
      setError('Failed to load stores list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [sort, token]); // Re-fetch when sort changes

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleClearFilters = () => {
    setFilters({
      name: '',
      email: '',
      address: '',
    });
    setTimeout(() => {
      fetchStores();
    }, 0);
  };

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

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Stores</h2>
        <div>
          <Link className="btn btn-sm btn-outline-dark me-2 rounded-0" to="/admin/dashboard">Dashboard</Link>
          <Link className="btn btn-sm btn-primary rounded-0" to="/admin/stores/add" id="stores-add-link">Add New Store</Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger rounded-0" role="alert" id="stores-list-error">
          {error}
        </div>
      )}

      {/* Filters Card */}
      <div className="card rounded-0 mb-4 bg-light">
        <div className="card-body">
          <form onSubmit={handleFilterSubmit} className="row g-3" id="stores-filter-form">
            <div className="col-md-4">
              <label htmlFor="filter-store-name" className="form-label mb-1">Store Name</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-store-name"
                name="name"
                value={filters.name}
                onChange={handleFilterChange}
                placeholder="Search store name"
              />
            </div>
            <div className="col-md-4">
              <label htmlFor="filter-store-email" className="form-label mb-1">Store Email</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-store-email"
                name="email"
                value={filters.email}
                onChange={handleFilterChange}
                placeholder="Search store email"
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="filter-store-address" className="form-label mb-1">Store Address</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-store-address"
                name="address"
                value={filters.address}
                onChange={handleFilterChange}
                placeholder="Search address"
              />
            </div>
            <div className="col-md-1 d-flex align-items-end gap-1">
              <button type="submit" className="btn btn-sm btn-dark w-100 rounded-0" id="filter-submit-btn">Filter</button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary w-100 rounded-0"
                onClick={handleClearFilters}
                id="filter-clear-btn"
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Stores Table */}
      {loading && stores.length === 0 ? (
        <p>Loading stores...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped" id="stores-table">
            <thead className="table-light">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-store-name"
                >
                  Store Name{renderSortIndicator('name')}
                </th>
                <th
                  onClick={() => handleSort('email')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-store-email"
                >
                  Email{renderSortIndicator('email')}
                </th>
                <th
                  onClick={() => handleSort('address')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-store-address"
                >
                  Address{renderSortIndicator('address')}
                </th>
                <th
                  onClick={() => handleSort('avg_rating')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-store-rating"
                >
                  Avg Rating{renderSortIndicator('avg_rating')}
                </th>
                <th>Owner Name</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No stores found.</td>
                </tr>
              ) : (
                stores.map((s) => (
                  <tr key={s.id} className="store-row">
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td>{s.avg_rating} / 5</td>
                    <td>{s.owner_name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStores;
