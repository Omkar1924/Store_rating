import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const NormalUserStores = () => {
  const { token } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sorting state
  const [sort, setSort] = useState({
    sortBy: 'name',
    sortOrder: 'ASC',
  });

  // Editing state for specific stores (key = storeId, value = rating value 1-5)
  const [editStoreId, setEditStoreId] = useState(null);
  const [selectedRating, setSelectedRating] = useState('5');
  const [submittingRating, setSubmittingRating] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          sortBy: sort.sortBy,
          sortOrder: sort.sortOrder,
        },
      });
      setStores(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching stores for user:', err);
      setError('Failed to fetch stores list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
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

  const startRating = (store) => {
    setEditStoreId(store.id);
    setSelectedRating(store.my_rating > 0 ? store.my_rating.toString() : '5');
  };

  const cancelRating = () => {
    setEditStoreId(null);
  };

  const saveRating = async (store) => {
    setSubmittingRating(true);
    setError('');
    setSuccessMsg('');

    try {
      const hasPreviousRating = store.my_rating > 0;
      const url = hasPreviousRating
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/ratings/${store.id}`
        : (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/ratings';

      const method = hasPreviousRating ? 'put' : 'post';
      const payload = hasPreviousRating
        ? { rating: parseInt(selectedRating, 10) }
        : { store_id: store.id, rating: parseInt(selectedRating, 10) };

      const response = await axios({
        method,
        url,
        data: payload,
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccessMsg(response.data.message || 'Rating submitted successfully');
      setEditStoreId(null);
      fetchStores();

      setTimeout(() => {
        setSuccessMsg('');
      }, 3000);
    } catch (err) {
      console.error('Error submitting rating:', err);
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to submit rating. Please try again.');
      }
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Rate Stores</h2>

      {error && (
        <div className="alert alert-danger rounded-0" role="alert" id="stores-rating-error">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="alert alert-success rounded-0" role="alert" id="stores-rating-success">
          {successMsg}
        </div>
      )}

      {loading && stores.length === 0 ? (
        <p>Loading stores list...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped" id="user-stores-table">
            <thead className="table-light">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-user-store-name"
                >
                  Store Name{renderSortIndicator('name')}
                </th>
                <th
                  onClick={() => handleSort('address')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-user-store-address"
                >
                  Address{renderSortIndicator('address')}
                </th>
                <th
                  onClick={() => handleSort('avg_rating')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-user-store-avg"
                >
                  Overall Rating{renderSortIndicator('avg_rating')}
                </th>
                <th
                  onClick={() => handleSort('my_rating')}
                  style={{ cursor: 'pointer' }}
                  id="th-sort-user-store-my"
                >
                  My Rating{renderSortIndicator('my_rating')}
                </th>
                <th style={{ width: '250px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No stores available to rate.</td>
                </tr>
              ) : (
                stores.map((s) => (
                  <tr key={s.id} className="store-row">
                    <td>{s.name}</td>
                    <td>{s.address}</td>
                    <td>{s.avg_rating > 0 ? `${s.avg_rating} / 5` : 'No ratings yet'}</td>
                    <td>{s.my_rating > 0 ? `${s.my_rating} / 5` : 'Not rated'}</td>
                    <td>
                      {editStoreId === s.id ? (
                        <div className="d-flex align-items-center gap-2">
                          <select
                            className="form-select form-select-sm rounded-0"
                            style={{ width: '80px' }}
                            value={selectedRating}
                            onChange={(e) => setSelectedRating(e.target.value)}
                            disabled={submittingRating}
                            id={`select-rating-${s.id}`}
                          >
                            <option value="1">1 Star</option>
                            <option value="2">2 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="5">5 Stars</option>
                          </select>
                          <button
                            className="btn btn-sm btn-success rounded-0"
                            onClick={() => saveRating(s)}
                            disabled={submittingRating}
                            id={`save-rating-${s.id}`}
                          >
                            Save
                          </button>
                          <button
                            className="btn btn-sm btn-secondary rounded-0"
                            onClick={cancelRating}
                            disabled={submittingRating}
                            id={`cancel-rating-${s.id}`}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-sm btn-primary rounded-0"
                          onClick={() => startRating(s)}
                          id={`rate-button-${s.id}`}
                        >
                          {s.my_rating > 0 ? 'Update Rating' : 'Rate Store'}
                        </button>
                      )}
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

export default NormalUserStores;
