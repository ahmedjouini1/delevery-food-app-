import React, { useEffect, useState } from 'react';
import { fetchOrders, cancelOrder } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import './MyOrders.css';

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  'out-for-delivery': 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrders();
      if (data?.success) {
        setOrders(data.orders || []);
      } else {
        setError(data?.message || 'Failed to load orders');
      }
    } catch (e) {
      setError(e?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const onCancel = async (orderId) => {
    try {
      await cancelOrder(orderId);
      setOrders((prev) => prev.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch (e) {
      alert(e?.message || 'Failed to cancel order');
    }
  };

  const filtered = status ? orders.filter(o => o.status === status) : orders;

  return (
    <div className="myorders-container">
      <div className="myorders-content">
        <div className="myorders-header">
          <h2 className="myorders-title">My Orders</h2>
          <div className="myorders-actions">
            <button className="myorders-button" onClick={() => navigate(-1)}>
              ← Back
            </button>
            <select className="myorders-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              {Object.keys(statusLabels).map((s) => (
                <option key={s} value={s}>{statusLabels[s]}</option>
              ))}
            </select>
            <button className="myorders-button primary" onClick={loadOrders}>Refresh</button>
          </div>
        </div>

        {loading && <p style={{ color: '#fff' }}>Loading...</p>}
        {error && <p style={{ color: '#ffcccc' }}>{error}</p>}

        {!loading && !error && filtered.length === 0 && (
          <p style={{ color: '#fff' }}>No orders yet.</p>
        )}

        <div className="myorders-grid">
          {filtered.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div>
                  <div><strong>Order #{order._id.slice(-6)}</strong></div>
                  <div style={{ fontSize: 12, opacity: 0.8 }}>{new Date(order.createdAt).toLocaleString()}</div>
                </div>
                <span className="badge">{statusLabels[order.status] || order.status}</span>
              </div>

              <ul className="order-items">
                {order.items?.map((it) => (
                  <li key={it._id || it.product}>
                    {it.quantity} x {it.name} — {it.price?.toFixed ? it.price.toFixed(2) : it.price} DT
                  </li>
                ))}
              </ul>

              <div className="order-footer">
                <div>
                  <div style={{ fontWeight: 700 }}>Total: {order.pricing?.total} DT</div>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>ETA: {order.estimatedDeliveryTime ? new Date(order.estimatedDeliveryTime).toLocaleTimeString() : '—'}</div>
                </div>
                <div>
                  {order.status !== 'cancelled' && order.status !== 'delivered' && (
                    <button className="cancel-btn" onClick={() => onCancel(order._id)}>
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
;

export default MyOrders;
