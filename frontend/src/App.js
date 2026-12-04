import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  CircleHelp,
  Coins,
  FileClock,
  HandCoins,
  House,
  Inbox,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import CreateAccount from './CreateAccount';
import Login from './Login';
import UserInfo from './UserInfo';
import Home from './Home';
import SendMoney from './SendMoney';
import RequestMoney from './RequestMoney';
import TransactionHistory from './TransactionHistory';
import PendingTransactionsSend from './PendingTransactionsSend';
import PendingTransactionsRecieve from './PendingTransactionsRecieve';
import WithdrawMoney from './WithdrawMoney';
import DepositMoney from './DepositMoney';
import Help from './Help';
import AdminDashboard from "./AdminDashboard";
import AdminAccessRequest from './AdminAccessRequest';
import NotAdmin from "./NotAdmin";
import axios from 'axios';

const api = process.env.REACT_APP_BACKEND_URL;

const AdminLink = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleAdminAccess = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${api}/bank/is-admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      navigate(res.data === true || res.data === 'true' ? '/admin-dashboard' : '/not-admin');
    } catch (err) {
      console.error('Admin check failed:', err.response?.data || err.message);
      navigate('/not-admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className="nav-link nav-link-button" type="button" onClick={handleAdminAccess} disabled={loading}>
      <ShieldCheck size={18} strokeWidth={1.8} />
      <span>{loading ? 'Checking access...' : 'Admin dashboard'}</span>
      <ArrowRight className="nav-link-arrow" size={15} />
    </button>
  );
};

const navigationItems = [
  { to: '/userinfo', label: 'My account', icon: UserRound },
  { to: '/sendmoney', label: 'Send money', icon: ArrowUpFromLine },
  { to: '/requestmoney', label: 'Request money', icon: HandCoins },
  { to: '/depositmoney', label: 'Deposit', icon: ArrowDownToLine },
  { to: '/withdrawmoney', label: 'Withdraw', icon: Coins },
  { to: '/pendingapprovals', label: 'Approvals', icon: Inbox },
  { to: '/pendingrequests', label: 'Requests', icon: ArrowLeftRight },
  { to: '/transactionhistory', label: 'Activity', icon: FileClock },
  { to: '/admin-access', label: 'Request admin access', icon: ShieldCheck },
];

const pageTitles = {
  '/': 'Overview',
  '/createAccount': 'Create account',
  '/login': 'Sign in',
  '/userinfo': 'My account',
  '/sendmoney': 'Send money',
  '/requestmoney': 'Request money',
  '/depositmoney': 'Deposit funds',
  '/withdrawmoney': 'Withdraw funds',
  '/pendingapprovals': 'Approvals',
  '/pendingrequests': 'Payment requests',
  '/transactionhistory': 'Activity',
  '/help': 'Help center',
  '/admin-dashboard': 'Admin dashboard',
  '/admin-access': 'Request admin access',
  '/not-admin': 'Access restricted',
};

const AppFrame = ({ isLoggedIn, handleLogout, children }) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Silverstone';

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <div className="app-shell">
      <aside className={`sidebar${mobileNavOpen ? ' sidebar-open' : ''}`}>
        <Link className="brand-lockup" to="/">
          <span className="brand-mark"><Coins size={21} strokeWidth={2.1} /></span>
          <span className="brand-name">silverstone<span>PRIVATE BANKING</span></span>
        </Link>

        <div className="sidebar-rule" />
        <p className="nav-caption">Workspace</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {!isLoggedIn ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                <House size={18} strokeWidth={1.8} /><span>Overview</span>
              </NavLink>
              <NavLink to="/createAccount" className={navLinkClass}><UserRound size={18} strokeWidth={1.8} /><span>Create account</span></NavLink>
              <NavLink to="/login" className={navLinkClass}><ArrowRight size={18} strokeWidth={1.8} /><span>Sign in</span></NavLink>
            </>
          ) : (
            <>
              {navigationItems.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navLinkClass}>
                  <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
                </NavLink>
              ))}
              <AdminLink />
              <NavLink to="/help" className={navLinkClass}><CircleHelp size={18} strokeWidth={1.8} /><span>Help center</span></NavLink>
              <Link className="nav-link nav-link-button nav-logout" to="/" onClick={handleLogout}>
                <LogOut size={18} strokeWidth={1.8} /><span>Sign out</span>
              </Link>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>{isLoggedIn ? 'Secure session' : 'Welcome'}</span>
          <span className="footer-status">{isLoggedIn ? 'ACTIVE' : 'ONLINE'}</span>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMobileNavOpen((open) => !open)}>
            {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className="topbar-title">
            <span className="eyebrow">SILVERSTONE / PERSONAL</span>
            <h1>{title}</h1>
          </div>
          <div className="topbar-tools">
            <span className="environment-pill"><span className="status-dot" />Digital banking</span>
            <div className="avatar-mark">S</div>
          </div>
        </header>
        <main className="page-stage">{children}</main>
      </div>
      {mobileNavOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
    </div>
  );
};

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
  };

  useEffect(() => {
    const checkToken = () => setIsLoggedIn(!!localStorage.getItem('token'));
    window.addEventListener('storage', checkToken);
    return () => window.removeEventListener('storage', checkToken);
  }, []);

  return (
    <Router>
      <AppFrame isLoggedIn={isLoggedIn} handleLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/createAccount" element={<CreateAccount />} />
          <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
          <Route path="/userinfo" element={<UserInfo />} />
          <Route path="/sendmoney" element={<SendMoney />} />
          <Route path="/requestmoney" element={<RequestMoney />} />
          <Route path="/transactionhistory" element={<TransactionHistory />} />
          <Route path="/pendingapprovals" element={<PendingTransactionsSend />} />
          <Route path="/pendingrequests" element={<PendingTransactionsRecieve />} />
          <Route path="/depositmoney" element={<DepositMoney />} />
          <Route path="/withdrawmoney" element={<WithdrawMoney />} />
          <Route path="/help" element={<Help />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-access" element={<AdminAccessRequest />} />
          <Route path="/not-admin" element={<NotAdmin />} />
        </Routes>
      </AppFrame>
    </Router>
  );
};

export default App;
