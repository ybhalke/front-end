import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">{greeting}, {user?.username || 'Trader'} 👋</h1>
        <p className="dashboard-date">{dateStr}</p>
      </div>

      {/* Stats */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-label">Total PnL</div>
          <div className="stat-card-value">—</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Win Rate</div>
          <div className="stat-card-value">—</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Trades</div>
          <div className="stat-card-value">0</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Avg PnL / Trade</div>
          <div className="stat-card-value">—</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section-header">
        <h2 className="dashboard-section-title">Quick Actions</h2>
      </div>

      <div className="dashboard-actions">
        <Link to="/add-trade" className="dashboard-action-card">
          <div className="dashboard-action-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </div>
          <div className="dashboard-action-text">
            <h3>Add Trade</h3>
            <p>Log a new trade entry</p>
          </div>
        </Link>

        <Link to="/brokers" className="dashboard-action-card">
          <div className="dashboard-action-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <div className="dashboard-action-text">
            <h3>Manage Brokers</h3>
            <p>Add or update broker credentials</p>
          </div>
        </Link>

        <Link to="/zerodha" className="dashboard-action-card">
          <div className="dashboard-action-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </div>
          <div className="dashboard-action-text">
            <h3>Zerodha</h3>
            <p>Connect your Zerodha account</p>
          </div>
        </Link>
      </div>

      {/* Recent Trades - Empty State */}
      <div className="dashboard-section-header">
        <h2 className="dashboard-section-title">Recent Trades</h2>
      </div>

      <div className="dashboard-empty">
        <svg className="dashboard-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
        </svg>
        <h3>No trades yet</h3>
        <p>Start logging your trades to see analytics and PnL tracking here.</p>
        <Link to="/add-trade" className="dashboard-empty-btn">
          + Add Your First Trade
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
