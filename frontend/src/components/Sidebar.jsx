import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Settings, 
  Menu,
  ChevronLeft,
  Sun,
  Moon,
  Activity
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Question Bank', path: '/questions', icon: <BookOpen size={20} /> },
    { name: 'Paper Generator', path: '/generator', icon: <FileText size={20} /> },
    { name: 'AI Audit Logs', path: '/ai-logs', icon: <Activity size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : styles.sidebarExpanded}`}>
      <div className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            {/* Hexagon or generic logo placeholder */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
          </div>
          {!collapsed && <span className={styles.brandText}>ExamSaaS</span>}
        </div>
        
        <button onClick={toggleSidebar} className={styles.toggleBtn}>
          {collapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className={`${styles.nav} custom-scrollbar`}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <div className={styles.icon}>{item.icon}</div>
            <span className={styles.label}>{item.name}</span>
            {collapsed && <div className={styles.tooltip}>{item.name}</div>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button 
          onClick={toggleTheme} 
          className={styles.themeToggle}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          <div className={styles.icon}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </div>
          <span className={styles.label}>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          {collapsed && <div className={styles.tooltip}>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</div>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
