import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/ConfirmModal/ConfirmModal';
import api from '../../api/axios';
import './Brokers.css';

const BROKER_OPTIONS = [
  { value: '', label: 'Select a broker' },
  { value: 'Zerodha - Kite', label: 'Zerodha - Kite' },
  { value: 'Upstox', label: 'Upstox' },
  { value: 'Angel One', label: 'Angel One' },
  { value: 'Dhan', label: 'Dhan' },
];

function Brokers() {
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [formData, setFormData] = useState({ brokerName: '', apiKey: '', apiSecret: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [connectingId, setConnectingId] = useState(null);
  const toast = useToast();

  // Fetch brokers on mount
  useEffect(() => {
    fetchBrokers();
  }, []);

  const fetchBrokers = async () => {
    try {
      const res = await api.get('/get/brokers');
      console.log('Brokers API response:', res.data);
      if (res.data.success) {
        setBrokers(res.data.data || []);
      }
    } catch (err) {
      console.log('Brokers fetch error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (broker) => {
    setConnectingId(broker.id);
    try {
      // Pass brokerId so the backend can fetch ApiKey from DB
      const res = await api.get(`/integration/kite/connect-url?brokerId=${broker.id}`);
      if (res.data.success && res.data.data) {
        // Zerodha does NOT echo back a state param in the callback,
        // so persist brokerId in sessionStorage before the redirect.
        sessionStorage.setItem('zerodha_pending_broker_id', broker.id);
        window.location.href = res.data.data;
      } else {
        toast.error(res.data.message || 'Failed to get connect URL.');
      }
    } catch (err) {
      console.log('Connect broker error:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to connect broker. Please try again.');
    } finally {
      setConnectingId(null);
    }
  };

  const openAddModal = () => {
    setEditTarget(null);
    setFormData({ brokerName: '', apiKey: '', apiSecret: '' });
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (broker) => {
    setEditTarget(broker);
    setFormData({
      brokerName: broker.brokerName || '',
      apiKey: broker.apiKey || '',
      apiSecret: '',
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditTarget(null);
    setFormError('');
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const isEdit = !!editTarget;

    // For add: all fields required. For edit: apiSecret optional (keep existing if blank)
    if (!formData.brokerName.trim() || !formData.apiKey.trim()) {
      setFormError('Broker and API Key are required.');
      return;
    }
    if (!isEdit && !formData.apiSecret.trim()) {
      setFormError('API Secret is required.');
      return;
    }

    setSubmitting(true);
    try {
      let res;
      if (isEdit) {
        const payload = {
          BrokerName: formData.brokerName,
          ApiKey: formData.apiKey,
        };
        // Only send ApiSecret if user entered a new one
        if (formData.apiSecret.trim()) {
          payload.ApiSecret = formData.apiSecret;
        }
        res = await api.patch(`/update/broker/${editTarget.id}`, payload);
        console.log('Edit broker response:', res.data);
      } else {
        res = await api.post('/add/broker', {
          BrokerName: formData.brokerName,
          ApiKey: formData.apiKey,
          ApiSecret: formData.apiSecret,
        });
        console.log('Add broker response:', res.data);
      }

      if (res.data.success) {
        toast.success(isEdit ? 'Broker updated successfully!' : 'Broker added successfully!');
        closeModal();
        fetchBrokers();
      } else {
        setFormError(res.data.message || `Failed to ${isEdit ? 'update' : 'add'} broker.`);
      }
    } catch (err) {
      console.log(`${isEdit ? 'Edit' : 'Add'} broker error:`, err.response?.data || err.message);
      setFormError(err.response?.data?.message || `Failed to ${isEdit ? 'update' : 'add'} broker. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (broker) => {
    setConfirmTarget(broker);
  };

  const handleDeleteConfirm = async () => {
    if (!confirmTarget) return;

    setDeletingId(confirmTarget.id);
    try {
      const res = await api.delete(`/delete/broker/${confirmTarget.id}`);
      console.log('Delete broker response:', res.data);
      if (res.data.success) {
        toast.success('Broker deleted successfully!');
        setConfirmTarget(null);
        fetchBrokers();
      } else {
        toast.error(res.data.message || 'Failed to delete broker.');
      }
    } catch (err) {
      console.log('Delete broker error:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to delete broker.');
    } finally {
      setDeletingId(null);
    }
  };

  const maskValue = (val) => {
    if (!val || val.length <= 6) return '••••••';
    return val.slice(0, 4) + '••••' + val.slice(-4);
  };

  // A broker is effectively active only if isActive is true AND its token has not expired
  const isEffectivelyActive = (broker) => {
    if (!broker.isActive) return false;
    if (broker.tokenExpiry) {
      const expiry = new Date(broker.tokenExpiry);
      if (expiry < new Date()) return false; // token has expired
    }
    return true;
  };

  return (
    <div>
      {/* Header */}
      <div className="brokers-header">
        <h1 className="brokers-title">Brokers</h1>
        <button className="brokers-add-btn" onClick={openAddModal}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Broker
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '3rem' }}>Loading brokers...</p>
      ) : brokers.length === 0 ? (
        <div className="brokers-empty">
          <svg className="brokers-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
          <h3>No brokers added</h3>
          <p>Add your broker credentials to start integrating with trading platforms.</p>
          <button className="dashboard-empty-btn" onClick={openAddModal}>+ Add Your First Broker</button>
        </div>
      ) : (
        <div className="brokers-grid">
          {brokers.map((broker) => (
            <div className="broker-card" key={broker.id}>
              <div className="broker-card-header">
                <span className="broker-card-name">{broker.brokerName}</span>
                <span className={`broker-card-status ${isEffectivelyActive(broker) ? 'active' : 'inactive'}`}>
                  <span className="broker-card-status-dot" />
                  {isEffectivelyActive(broker) ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="broker-card-details">
                <div className="broker-card-field">
                  <span className="broker-card-field-label">API Key</span>
                  <span className="broker-card-field-value">{maskValue(broker.apiKey)}</span>
                </div>
                <div className="broker-card-field">
                  <span className="broker-card-field-label">API Secret</span>
                  <span className="broker-card-field-value">••••••••</span>
                </div>
                <div className="broker-card-field">
                  <span className="broker-card-field-label">Token Expiry</span>
                  <span
                    className="broker-card-field-value"
                    style={{
                      color:
                        broker.tokenExpiry && new Date(broker.tokenExpiry) < new Date()
                          ? 'var(--color-danger, #ef4444)'
                          : undefined,
                    }}
                  >
                    {broker.tokenExpiry
                      ? new Date(broker.tokenExpiry).toLocaleDateString()
                      : '—'}
                  </span>
                </div>
              </div>
              <div className="broker-card-actions">
                <button className="broker-card-connect-btn" onClick={() => handleConnect(broker)} disabled={connectingId === (broker.id || broker.brokerId)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  {connectingId === (broker.id || broker.brokerId) ? 'Connecting...' : 'Connect'}
                </button>
                <button className="broker-card-edit-btn" onClick={() => openEditModal(broker)}>Edit</button>
                <button
                  className="broker-card-delete-btn"
                  onClick={() => handleDeleteClick(broker)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Broker Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editTarget ? 'Edit Broker' : 'Add Broker'}</h2>
              <button className="modal-close-btn" onClick={closeModal}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {formError && <p className="modal-error">{formError}</p>}

            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="modal-field">
                <label className="modal-label" htmlFor="brokerName">Broker</label>
                <select id="brokerName" name="brokerName" className="modal-select" value={formData.brokerName} onChange={handleChange} required>
                  {BROKER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={opt.value === ''}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="apiKey">API Key</label>
                <input id="apiKey" name="apiKey" className="modal-input" type="text" placeholder="Your broker API key" value={formData.apiKey} onChange={handleChange} required />
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="apiSecret">API Secret</label>
                <input
                  id="apiSecret" name="apiSecret" className="modal-input" type="password"
                  placeholder={editTarget ? 'Leave blank to keep current' : 'Your broker API secret'}
                  value={formData.apiSecret} onChange={handleChange}
                  required={!editTarget}
                />
                {editTarget && (
                  <span className="modal-field-hint">Leave blank to keep the existing secret</span>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="modal-submit-btn" disabled={submitting}>
                  {submitting
                    ? (editTarget ? 'Updating...' : 'Adding...')
                    : (editTarget ? 'Update Broker' : 'Add Broker')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={!!confirmTarget}
        title="Delete Broker"
        message={
          <>
            Are you sure you want to delete <span className="confirm-highlight">{confirmTarget?.brokerName}</span>? This will remove all associated credentials and cannot be undone.
          </>
        }
        confirmText={deletingId ? 'Deleting...' : 'Delete Broker'}
        cancelText="Cancel"
        variant="danger"
        loading={!!deletingId}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

export default Brokers;
