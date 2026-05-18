import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Sidebar from './Sidebar';
import CookieConsent from './CookieConsent';
import { useAuth } from '../context/AuthContext';
import { getConsentCookie, setConsentCookie } from '../utils/cookieUtils';
import styles from './Layout.module.css';
import { useState, useEffect } from 'react';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [hasCookie, setHasCookie] = useState(true); // Default to true to avoid flash

  useEffect(() => {
    // Check if consent cookie exists
    const cookie = getConsentCookie();
    setHasCookie(!!cookie);
  }, []);

  const handleAcceptCookies = () => {
    if (user) {
      setConsentCookie(user.name, user.email, 3);
      setHasCookie(true);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // A simple title logic based on route
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard Overview';
      case '/questions': return 'Question Vault';
      case '/generator': return 'Paper Wizard';
      case '/settings': return 'System Settings';
      default: return 'Exam Generator';
    }
  };

  return (
    <div className={styles.layout}>
      {!hasCookie && <CookieConsent onAccept={handleAcceptCookies} />}
      <Sidebar />
      <div className={styles.mainContent}>
        <header className={styles.header}>
          <h1 className={styles.pageTitle}>{getPageTitle()}</h1>
          <div className={styles.userProfile}>
            <div className={styles.userInfo}>
              <button onClick={handleLogout} className={styles.logoutBtn} title="Logout">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
            <div className={styles.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
          </div>
        </header>
        <main className={`${styles.contentWrapper} custom-scrollbar`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
