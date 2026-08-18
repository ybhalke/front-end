import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import './Portfolio.css';

function Portfolio() {
  const [activeTab, setActiveTab] = useState('holdings');
  const [holdings, setHoldings] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHoldings = useCallback(async () => {
    try {
      const res = await api.get('/integration/kite/portfolio/holdings');
      if (res.data.success) {
        setHoldings(res.data.data || []);
      } else {
        setError(res.data.message || 'Failed to fetch holdings.');
      }
    } catch (err) {
      console.log('Holdings fetch error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to fetch holdings. Make sure your broker is connected.');
    }
  }, []);

  const fetchPositions = useCallback(async () => {
    try {
      const res = await api.get('/integration/kite/portfolio/positions');
      if (res.data.success) {
        // Positions response contains { net: [], day: [] }
        const posData = res.data.data;
        if (Array.isArray(posData)) {
          setPositions(posData);
        } else if (posData?.net) {
          setPositions(posData.net);
        } else {
          setPositions([]);
        }
      } else {
        setError(res.data.message || 'Failed to fetch positions.');
      }
    } catch (err) {
      console.log('Positions fetch error:', err.response?.data || err.message);
      // Don't overwrite holdings error
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    await Promise.all([fetchHoldings(), fetchPositions()]);
    setLoading(false);
  }, [fetchHoldings, fetchPositions]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ---- Computed summary for holdings ----
  const holdingsSummary = holdings.reduce(
    (acc, h) => {
      const invested = h.average_price * h.quantity;
      const current = h.last_price * h.quantity;
      acc.totalInvested += invested;
      acc.totalCurrent += current;
      acc.totalPnl += h.pnl;
      acc.totalDayChange += h.day_change * h.quantity;
      return acc;
    },
    { totalInvested: 0, totalCurrent: 0, totalPnl: 0, totalDayChange: 0 }
  );

  const overallChangePercent = holdingsSummary.totalInvested > 0
    ? ((holdingsSummary.totalCurrent - holdingsSummary.totalInvested) / holdingsSummary.totalInvested * 100)
    : 0;

  // ---- Helpers ----
  const formatCurrency = (val) => {
    const absVal = Math.abs(val);
    return (val < 0 ? '-' : '') + '₹' + absVal.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const pnlClass = (val) => (val > 0 ? 'positive' : val < 0 ? 'negative' : 'neutral');
  const valueClass = (val) => (val > 0 ? 'value-positive' : val < 0 ? 'value-negative' : 'value-neutral');

  // ---- Render ----
  return (
    <div>
      {/* Header */}
      <div className="portfolio-header">
        <h1 className="portfolio-title">Portfolio</h1>
        <button className="portfolio-refresh-btn" onClick={fetchAll} disabled={loading}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Tabs */}
      <div className="portfolio-tabs">
        <button
          className={`portfolio-tab${activeTab === 'holdings' ? ' active' : ''}`}
          onClick={() => setActiveTab('holdings')}
        >
          Holdings ({holdings.length})
        </button>
        <button
          className={`portfolio-tab${activeTab === 'positions' ? ' active' : ''}`}
          onClick={() => setActiveTab('positions')}
        >
          Positions ({positions.length})
        </button>
      </div>

      {/* Error */}
      {error && <div className="portfolio-error">{error}</div>}

      {/* Content */}
      {loading ? (
        <div className="portfolio-loading">
          <div className="portfolio-spinner" />
          <span>Loading portfolio...</span>
        </div>
      ) : activeTab === 'holdings' ? (
        <HoldingsView
          holdings={holdings}
          summary={holdingsSummary}
          overallChangePercent={overallChangePercent}
          formatCurrency={formatCurrency}
          pnlClass={pnlClass}
          valueClass={valueClass}
        />
      ) : (
        <PositionsView
          positions={positions}
          formatCurrency={formatCurrency}
          pnlClass={pnlClass}
          valueClass={valueClass}
        />
      )}
    </div>
  );
}

/* ========== Holdings View ========== */
function HoldingsView({ holdings, summary, overallChangePercent, formatCurrency, pnlClass, valueClass }) {
  if (holdings.length === 0) {
    return (
      <div className="portfolio-empty">
        <svg className="portfolio-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        <h3>No holdings found</h3>
        <p>Connect your broker to see your portfolio holdings here.</p>
        <Link to="/brokers" className="portfolio-empty-btn">Connect Broker</Link>
      </div>
    );
  }

  return (
    <>
      {/* Summary Cards */}
      <div className="portfolio-summary">
        <div className="portfolio-summary-card">
          <div className="portfolio-summary-label">Total Invested</div>
          <div className="portfolio-summary-value">{formatCurrency(summary.totalInvested)}</div>
        </div>
        <div className="portfolio-summary-card">
          <div className="portfolio-summary-label">Current Value</div>
          <div className="portfolio-summary-value">{formatCurrency(summary.totalCurrent)}</div>
        </div>
        <div className="portfolio-summary-card">
          <div className="portfolio-summary-label">Total P&L</div>
          <div className={`portfolio-summary-value ${pnlClass(summary.totalPnl)}`}>
            {formatCurrency(summary.totalPnl)}
          </div>
          <div className="portfolio-summary-sub">
            {overallChangePercent >= 0 ? '+' : ''}{overallChangePercent.toFixed(2)}% overall
          </div>
        </div>
        <div className="portfolio-summary-card">
          <div className="portfolio-summary-label">Day Change</div>
          <div className={`portfolio-summary-value ${pnlClass(summary.totalDayChange)}`}>
            {formatCurrency(summary.totalDayChange)}
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="portfolio-table-wrapper">
        <table className="portfolio-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th className="right">Qty</th>
              <th className="right">Avg Price</th>
              <th className="right">LTP</th>
              <th className="right">Invested</th>
              <th className="right">Current</th>
              <th className="right">P&L</th>
              <th className="right">Day Change</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const invested = h.average_price * h.quantity;
              const current = h.last_price * h.quantity;
              return (
                <tr key={h.instrument_token || h.tradingsymbol}>
                  <td>
                    <div className="symbol-cell">
                      <div className={`symbol-badge ${pnlClass(h.pnl)}`}>
                        {h.tradingsymbol?.slice(0, 2)}
                      </div>
                      <div>
                        <div className="symbol-name">{h.tradingsymbol}</div>
                        <div className="symbol-exchange">{h.exchange}</div>
                      </div>
                    </div>
                  </td>
                  <td className="right">{h.quantity}</td>
                  <td className="right">{formatCurrency(h.average_price)}</td>
                  <td className="right">{formatCurrency(h.last_price)}</td>
                  <td className="right">{formatCurrency(invested)}</td>
                  <td className="right">{formatCurrency(current)}</td>
                  <td className="right">
                    <span className={valueClass(h.pnl)}>{formatCurrency(h.pnl)}</span>
                  </td>
                  <td className="right">
                    <span className={`change-badge ${pnlClass(h.day_change_percentage)}`}>
                      {h.day_change_percentage >= 0 ? '▲' : '▼'} {Math.abs(h.day_change_percentage).toFixed(2)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ========== Positions View ========== */
function PositionsView({ positions, formatCurrency, pnlClass, valueClass }) {
  if (positions.length === 0) {
    return (
      <div className="portfolio-empty">
        <svg className="portfolio-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
        <h3>No open positions</h3>
        <p>You don't have any open positions right now. They will appear here when you have active intraday or F&O trades.</p>
      </div>
    );
  }

  return (
    <div className="portfolio-table-wrapper">
      <table className="portfolio-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th className="right">Qty</th>
            <th className="right">Avg Price</th>
            <th className="right">LTP</th>
            <th className="right">P&L</th>
            <th className="right">Product</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p, idx) => (
            <tr key={p.instrument_token || idx}>
              <td>
                <div className="symbol-cell">
                  <div className={`symbol-badge ${pnlClass(p.pnl)}`}>
                    {p.tradingsymbol?.slice(0, 2)}
                  </div>
                  <div>
                    <div className="symbol-name">{p.tradingsymbol}</div>
                    <div className="symbol-exchange">{p.exchange}</div>
                  </div>
                </div>
              </td>
              <td className="right">{p.quantity}</td>
              <td className="right">{formatCurrency(p.average_price)}</td>
              <td className="right">{formatCurrency(p.last_price)}</td>
              <td className="right">
                <span className={valueClass(p.pnl)}>{formatCurrency(p.pnl)}</span>
              </td>
              <td className="right">
                <span className="change-badge positive" style={
                  p.product === 'MIS'
                    ? { background: '#eff6ff', color: '#2563eb' }
                    : {}
                }>
                  {p.product}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Portfolio;
