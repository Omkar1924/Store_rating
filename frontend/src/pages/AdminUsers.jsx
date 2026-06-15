import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminUsers = () => {
  const { token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters State
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });

  // Sorting State
  const [sort, setSort] = useState({
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  const fetchUsers = async () => {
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

      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setUsers(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [sort, token]); // Re-fetch on sort change

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleClearFilters = () => {
    setFilters({
      name: '',
      email: '',
      address: '',
      role: '',
    });
    // Triggers refetch because we call fetchUsers immediately with cleared state
    setTimeout(() => {
      fetchUsers();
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
        <h2>Manage Users</h2>
        <div>
          <Link className="btn btn-sm btn-outline-dark me-2 rounded-0" to="/admin/dashboard">Dashboard</Link>
          <Link className="btn btn-sm btn-primary rounded-0" to="/admin/users/add" id="users-add-link">Add New User</Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger rounded-0" role="alert" id="users-list-error">
          {error}
        </div>
      )}

      {/* Filters Form */}
      <div className="card rounded-0 mb-4 bg-light">
        <div className="card-body">
          <form onSubmit={handleFilterSubmit} className="row g-3" id="users-filter-form">
            <div className="col-md-3">
              <label htmlFor="filter-name" className="form-label mb-1">Name</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-name"
                name="name"
                value={filters.name}
                onChange={handleFilterChange}
                placeholder="Search name"
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="filter-email" className="form-label mb-1">Email</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-email"
                name="email"
                value={filters.email}
                onChange={handleFilterChange}
                placeholder="Search email"
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="filter-address" className="form-label mb-1">Address</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-0"
                id="filter-address"
                name="address"
                value={filters.address}
                onChange={handleFilterChange}
                placeholder="Search address"
              />
            </div>
            <div className="col-md-2">
              <label htmlFor="filter-role" className="form-label mb-1">Role</label>
              <select
                className="form-select form-select-sm rounded-0"
                id="filter-role"
                name="role"
                value={filters.role}
                onChange={handleFilterChange}
              >
                <option value="">All Roles</option>
                <option value="system_admin">System Admin</option>
                <option value="normal_user">Normal User</option>
                <option value="store_owner">Store Owner</option>
              </select>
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

      {/* Users Table */}
      {loading && users.length === 0 ? (
        <p>Loading users...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped" id="users-table">
            <thead className="table-light">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-name"
                >
                  Name{renderSortIndicator('name')}
                </th>
                <th
                  onClick={() => handleSort('email')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-email"
                >
                  Email{renderSortIndicator('email')}
                </th>
                <th
                  onClick={() => handleSort('address')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-address"
                >
                  Address{renderSortIndicator('address')}
                </th>
                <th
                  onClick={() => handleSort('role')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-role"
                >
                  Role{renderSortIndicator('role')}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No users found.</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="user-row">
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>{u.role}</td>
                    <td>
                      <Link
                        className="btn btn-sm btn-outline-dark rounded-0"
                        to={`/admin/users/${u.id}`}
                        id={`view-user-${u.id}`}
                      >
                        View Details
                      </Link>
                    </td>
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

export default AdminUsers;
