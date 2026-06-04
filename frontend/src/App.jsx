import React, { useState } from 'react';
import { LayoutDashboard, Key, CreditCard, Activity, Cpu, Plus, XCircle } from 'lucide-react';
import './index.css';

// Mock data
const mockLedger = [
  { id: 1, prompt: "Translate 'hello' to French", tokens: 12, date: "2026-06-04 10:23 AM" },
  { id: 2, prompt: "Summarize the article...", tokens: 450, date: "2026-06-04 11:05 AM" },
  { id: 3, prompt: "Write a python script...", tokens: 120, date: "2026-06-04 01:15 PM" }
];

const mockInvoices = [
  { id: "INV-001", amount: "$120.00", status: "Paid", date: "2026-05-01" },
  { id: "INV-002", amount: "$145.50", status: "Paid", date: "2026-06-01" },
  { id: "INV-003", amount: "$45.00", status: "Pending", date: "2026-06-04" }
];

function DashboardView() {
  return (
    <div className="animate-fade-in">
      <h2>Dashboard & Usage</h2>
      
      <div className="dashboard-grid">
        <div className="glass-card">
          <div className="flex-between">
            <span className="stat-label">Available Tokens</span>
            <Activity size={20} color="var(--primary)" />
          </div>
          <div className="stat-value">50,000</div>
          <span style={{color: 'var(--success)', fontSize: '0.875rem'}}>All systems operational</span>
        </div>
        
        <div className="glass-card">
          <div className="flex-between">
            <span className="stat-label">Tokens Used (Today)</span>
            <Cpu size={20} color="var(--accent)" />
          </div>
          <div className="stat-value">582</div>
          <span style={{color: 'var(--text-muted)', fontSize: '0.875rem'}}>Across 3 generations</span>
        </div>
      </div>

      <div className="glass-card">
        <h3>Recent Generations</h3>
        <div className="table-container" style={{marginTop: '1rem'}}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Prompt Snippet</th>
                <th>Tokens Used</th>
              </tr>
            </thead>
            <tbody>
              {mockLedger.map(item => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>"{item.prompt}"</td>
                  <td>
                    <span className="badge badge-active">{item.tokens}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ApiKeysView() {
  const [keys, setKeys] = useState([
    { id: 1, key: "sk_test_1234567890abcdef", status: "active", created: "2026-06-01" }
  ]);

  const handleGenerate = () => {
    const newKey = "sk_test_" + Math.random().toString(36).substring(2, 15);
    setKeys([...keys, { id: Date.now(), key: newKey, status: "active", created: new Date().toISOString().split('T')[0] }]);
  };

  const handleRevoke = (id) => {
    setKeys(keys.map(k => k.id === id ? { ...k, status: "revoked" } : k));
  };

  return (
    <div className="animate-fade-in">
      <div className="flex-between" style={{marginBottom: '1.5rem'}}>
        <h2>API Keys</h2>
        <button className="btn btn-primary" onClick={handleGenerate}>
          <Plus size={16} /> Generate New Key
        </button>
      </div>

      <div className="glass-card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {keys.map(k => (
                <tr key={k.id}>
                  <td><span className="code-block">{k.key}</span></td>
                  <td>{k.created}</td>
                  <td>
                    <span className={`badge ${k.status === 'active' ? 'badge-active' : 'badge-revoked'}`}>
                      {k.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {k.status === 'active' && (
                      <button className="btn btn-danger" onClick={() => handleRevoke(k.id)}>
                        <XCircle size={16} /> Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function FinanceView() {
  return (
    <div className="animate-fade-in">
      <div className="flex-between" style={{marginBottom: '1.5rem'}}>
        <h2>Billing & Finance</h2>
        <button className="btn btn-primary">
          <CreditCard size={16} /> Update Credit Card
        </button>
      </div>

      <div className="glass-card">
        <h3>Payment History</h3>
        <div className="table-container" style={{marginTop: '1rem'}}>
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockInvoices.map(inv => (
                <tr key={inv.id}>
                  <td><strong>{inv.id}</strong></td>
                  <td>{inv.date}</td>
                  <td>{inv.amount}</td>
                  <td>
                    <span className={`badge ${inv.status === 'Paid' ? 'badge-active' : 'badge-revoked'}`}>
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function App() {
  // Mock JWT session state
  const [role, setRole] = useState('Admin'); // Admin, Developer, Finance
  const [currentView, setCurrentView] = useState('dashboard');

  // Conditional rendering checks
  const canSeeDashboard = role === 'Admin' || role === 'Developer';
  const canSeeApiKeys = role === 'Admin' || role === 'Developer';
  const canSeeFinance = role === 'Admin' || role === 'Finance';

  // Force navigate if role change hides current view
  React.useEffect(() => {
    if (currentView === 'dashboard' && !canSeeDashboard) setCurrentView('finance');
    if (currentView === 'api_keys' && !canSeeApiKeys) setCurrentView(canSeeDashboard ? 'dashboard' : 'finance');
    if (currentView === 'finance' && !canSeeFinance) setCurrentView('dashboard');
  }, [role, currentView, canSeeDashboard, canSeeApiKeys, canSeeFinance]);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <Cpu size={24} color="white" />
          </div>
          <span>LocalAI</span>
        </div>

        <nav className="nav-links">
          {canSeeDashboard && (
            <button 
              className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentView('dashboard')}
            >
              <LayoutDashboard size={20} /> Dashboard
            </button>
          )}
          
          {canSeeApiKeys && (
            <button 
              className={`nav-item ${currentView === 'api_keys' ? 'active' : ''}`}
              onClick={() => setCurrentView('api_keys')}
            >
              <Key size={20} /> API Keys
            </button>
          )}

          {canSeeFinance && (
            <button 
              className={`nav-item ${currentView === 'finance' ? 'active' : ''}`}
              onClick={() => setCurrentView('finance')}
            >
              <CreditCard size={20} /> Billing
            </button>
          )}
        </nav>

        {/* Role Switcher (Mocking the JWT Session) */}
        <div className="role-switcher">
          <span className="role-label">Simulate Session Role</span>
          <select 
            className="role-select" 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Admin">Admin (All Access)</option>
            <option value="Developer">Developer (No Billing)</option>
            <option value="Finance">Finance (Billing Only)</option>
          </select>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header style={{marginBottom: '2rem'}}>
          <h1 style={{margin: 0}}>Welcome back, {role}</h1>
          <p style={{color: 'var(--text-muted)'}}>Here's your organization's overview.</p>
        </header>

        {currentView === 'dashboard' && canSeeDashboard && <DashboardView />}
        {currentView === 'api_keys' && canSeeApiKeys && <ApiKeysView />}
        {currentView === 'finance' && canSeeFinance && <FinanceView />}
      </main>
    </div>
  );
}

export default App;
