import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';
import './AddTrade.css';

const INSTRUMENT_OPTIONS = [
  { value: '', label: 'Select instrument' },
  { value: 'Equity', label: 'Equity' },
  { value: 'F&O', label: 'F&O' },
];

function getDefaultDateTime() {
  // Return ISO string suitable for datetime-local input (YYYY-MM-DDTHH:MM)
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

const INITIAL_FORM = {
  symbol: '',
  instrumentType: '',
  tradeType: 'Buy',
  entryPrice: '',
  exitPrice: '',
  quantity: '',
  stoploss: '',
  target: '',
  entryTime: getDefaultDateTime(),
  exitTime: getDefaultDateTime(),
  charges: '',
  strategy: '',
  setup: '',
  notes: '',
};

function AddTrade() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field-level error on change
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const setTradeType = (type) => {
    setForm((prev) => ({ ...prev, tradeType: type }));
  };



  const validate = () => {
    const errors = {};
    if (!form.symbol.trim()) errors.symbol = 'Symbol is required';
    if (!form.instrumentType) errors.instrumentType = 'Select an instrument type';
    if (!form.entryPrice || parseFloat(form.entryPrice) <= 0) errors.entryPrice = 'Enter a valid entry price';
    if (!form.exitPrice || parseFloat(form.exitPrice) <= 0) errors.exitPrice = 'Enter a valid exit price';
    if (!form.quantity || parseInt(form.quantity, 10) <= 0) errors.quantity = 'Enter a valid quantity';
    if (!form.entryTime) errors.entryTime = 'Entry time is required';
    if (!form.exitTime) errors.exitTime = 'Exit time is required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Please fix the highlighted fields before submitting.');
      return;
    }

    const payload = {
      symbol: form.symbol.trim().toUpperCase(),
      instrumentType: form.instrumentType,
      tradeType: form.tradeType,
      entryPrice: parseFloat(form.entryPrice),
      exitPrice: parseFloat(form.exitPrice),
      quantity: parseInt(form.quantity, 10),
      stoploss: parseFloat(form.stoploss) || 0,
      target: parseFloat(form.target) || 0,
      entryTime: new Date(form.entryTime).toISOString(),
      exitTime: new Date(form.exitTime).toISOString(),
      charges: parseFloat(form.charges) || 0,
      strategy: form.strategy.trim() || null,
      setup: form.setup.trim() || null,
      notes: form.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      const res = await api.post('/trades/add', payload);
      console.log('Add trade response:', res.data);
      if (res.data.success) {
        toast.success('Trade added successfully!');
        setSuccess(true);
      } else {
        setFormError(res.data.message || 'Failed to add trade.');
      }
    } catch (err) {
      console.log('Add trade error:', err.response?.data || err.message);
      setFormError(err.response?.data?.message || 'Failed to add trade. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({ ...INITIAL_FORM, entryTime: getDefaultDateTime(), exitTime: getDefaultDateTime() });
    setFormError('');
    setFieldErrors({});
  };

  const handleAddAnother = () => {
    setSuccess(false);
    handleReset();
  };

  // ---- Success State ----
  if (success) {
    return (
      <div>
        <div className="add-trade-header">
          <div>
            <h1 className="add-trade-title">Add Trade</h1>
            <p className="add-trade-subtitle">Log your trades to track performance</p>
          </div>
        </div>
        <div className="add-trade-success">
          <div className="add-trade-success-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2>Trade Added Successfully!</h2>
          <p>Your trade has been logged and is ready for review.</p>
          <div className="add-trade-success-actions">
            <button className="add-trade-another-btn" onClick={handleAddAnother}>
              + Add Another Trade
            </button>
            <button className="add-trade-view-btn" onClick={() => navigate('/trades')}>
              View All Trades
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- Form State ----
  return (
    <div>
      {/* Header */}
      <div className="add-trade-header">
        <div>
          <h1 className="add-trade-title">Add Trade</h1>
          <p className="add-trade-subtitle">Log your trades to track performance</p>
        </div>
      </div>

      {formError && <p className="add-trade-error">{formError}</p>}

      {/* Form */}
      <form className="add-trade-form" onSubmit={handleSubmit}>

        {/* Section 1: Trade Info */}
        <div className="add-trade-section">
          <div className="add-trade-section-header">
            <div className="add-trade-section-icon info">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <div>
              <div className="add-trade-section-title">Trade Information</div>
              <div className="add-trade-section-desc">Basic details about the trade</div>
            </div>
          </div>
          <div className="add-trade-grid-3">
            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="symbol">Symbol <span className="required">*</span></label>
              <input
                id="symbol"
                name="symbol"
                type="text"
                className={`add-trade-input${fieldErrors.symbol ? ' error' : ''}`}
                placeholder="e.g. RELIANCE, NIFTY"
                value={form.symbol}
                onChange={handleChange}
                autoComplete="off"
              />
              {fieldErrors.symbol && <span className="add-trade-field-error">{fieldErrors.symbol}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="instrumentType">Instrument Type <span className="required">*</span></label>
              <select
                id="instrumentType"
                name="instrumentType"
                className={`add-trade-select${fieldErrors.instrumentType ? ' error' : ''}`}
                value={form.instrumentType}
                onChange={handleChange}
              >
                {INSTRUMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.value === ''}>{opt.label}</option>
                ))}
              </select>
              {fieldErrors.instrumentType && <span className="add-trade-field-error">{fieldErrors.instrumentType}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label">Trade Type <span className="required">*</span></label>
              <div className="add-trade-toggle">
                <button
                  type="button"
                  className={`add-trade-toggle-btn${form.tradeType === 'Buy' ? ' active buy' : ''}`}
                  onClick={() => setTradeType('Buy')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 17" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                  Buy
                </button>
                <button
                  type="button"
                  className={`add-trade-toggle-btn${form.tradeType === 'Sell' ? ' active sell' : ''}`}
                  onClick={() => setTradeType('Sell')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 18 13.5 8.5 8.5 13.5 1 7" />
                    <polyline points="17 18 23 18 23 12" />
                  </svg>
                  Sell
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Pricing & Quantity */}
        <div className="add-trade-section">
          <div className="add-trade-section-header">
            <div className="add-trade-section-icon pricing">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <div className="add-trade-section-title">Pricing & Quantity</div>
              <div className="add-trade-section-desc">Enter price levels and quantity</div>
            </div>
          </div>
          <div className="add-trade-grid-3-2">
            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="entryPrice">Entry Price <span className="required">*</span></label>
              <input
                id="entryPrice"
                name="entryPrice"
                type="number"
                step="0.01"
                min="0"
                className={`add-trade-input${fieldErrors.entryPrice ? ' error' : ''}`}
                placeholder="0.00"
                value={form.entryPrice}
                onChange={handleChange}
              />
              {fieldErrors.entryPrice && <span className="add-trade-field-error">{fieldErrors.entryPrice}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="exitPrice">Exit Price <span className="required">*</span></label>
              <input
                id="exitPrice"
                name="exitPrice"
                type="number"
                step="0.01"
                min="0"
                className={`add-trade-input${fieldErrors.exitPrice ? ' error' : ''}`}
                placeholder="0.00"
                value={form.exitPrice}
                onChange={handleChange}
              />
              {fieldErrors.exitPrice && <span className="add-trade-field-error">{fieldErrors.exitPrice}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="quantity">Quantity <span className="required">*</span></label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                step="1"
                min="1"
                className={`add-trade-input${fieldErrors.quantity ? ' error' : ''}`}
                placeholder="0"
                value={form.quantity}
                onChange={handleChange}
              />
              {fieldErrors.quantity && <span className="add-trade-field-error">{fieldErrors.quantity}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="stoploss">Stoploss</label>
              <input
                id="stoploss"
                name="stoploss"
                type="number"
                step="0.01"
                min="0"
                className="add-trade-input"
                placeholder="0.00"
                value={form.stoploss}
                onChange={handleChange}
              />
              <span className="add-trade-field-hint">Your stop-loss price level</span>
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="target">Target</label>
              <input
                id="target"
                name="target"
                type="number"
                step="0.01"
                min="0"
                className="add-trade-input"
                placeholder="0.00"
                value={form.target}
                onChange={handleChange}
              />
              <span className="add-trade-field-hint">Your target price level</span>
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="charges">Charges</label>
              <input
                id="charges"
                name="charges"
                type="number"
                step="0.01"
                min="0"
                className="add-trade-input"
                placeholder="0.00"
                value={form.charges}
                onChange={handleChange}
              />
              <span className="add-trade-field-hint">Brokerage, taxes, etc.</span>
            </div>
          </div>
        </div>

        {/* Section 3: Timing */}
        <div className="add-trade-section">
          <div className="add-trade-section-header">
            <div className="add-trade-section-icon timing">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <div className="add-trade-section-title">Timing</div>
              <div className="add-trade-section-desc">When the trade was entered and exited</div>
            </div>
          </div>
          <div className="add-trade-grid-2">
            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="entryTime">Entry Time <span className="required">*</span></label>
              <input
                id="entryTime"
                name="entryTime"
                type="datetime-local"
                className={`add-trade-input${fieldErrors.entryTime ? ' error' : ''}`}
                value={form.entryTime}
                onChange={handleChange}
              />
              {fieldErrors.entryTime && <span className="add-trade-field-error">{fieldErrors.entryTime}</span>}
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="exitTime">Exit Time <span className="required">*</span></label>
              <input
                id="exitTime"
                name="exitTime"
                type="datetime-local"
                className={`add-trade-input${fieldErrors.exitTime ? ' error' : ''}`}
                value={form.exitTime}
                onChange={handleChange}
              />
              {fieldErrors.exitTime && <span className="add-trade-field-error">{fieldErrors.exitTime}</span>}
            </div>
          </div>
        </div>

        {/* Section 4: Strategy & Notes */}
        <div className="add-trade-section">
          <div className="add-trade-section-header">
            <div className="add-trade-section-icon strategy">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <div>
              <div className="add-trade-section-title">Strategy & Notes</div>
              <div className="add-trade-section-desc">Optional — document your trading rationale</div>
            </div>
          </div>
          <div className="add-trade-grid-2">
            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="strategy">Strategy</label>
              <input
                id="strategy"
                name="strategy"
                type="text"
                className="add-trade-input"
                placeholder="e.g. Breakout, Momentum, Scalping"
                value={form.strategy}
                onChange={handleChange}
              />
            </div>

            <div className="add-trade-field">
              <label className="add-trade-label" htmlFor="setup">Setup</label>
              <input
                id="setup"
                name="setup"
                type="text"
                className="add-trade-input"
                placeholder="e.g. Bull Flag, Support Bounce"
                value={form.setup}
                onChange={handleChange}
              />
            </div>

            <div className="add-trade-field full-width">
              <label className="add-trade-label" htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                className="add-trade-textarea"
                placeholder="Any additional notes about this trade..."
                value={form.notes}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="add-trade-actions">
          <button type="button" className="add-trade-reset-btn" onClick={handleReset}>
            Reset Form
          </button>
          <button type="submit" className="add-trade-submit-btn" disabled={submitting}>
            {submitting ? (
              'Submitting...'
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Add Trade
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddTrade;
