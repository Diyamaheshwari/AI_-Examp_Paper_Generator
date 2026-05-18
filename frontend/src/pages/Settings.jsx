import React, { useState } from 'react';
import { User, Shield, Bell, Database, Save, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Auth.module.css'; // Reusing some auth card styles

const Settings = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');

  const handleUpdate = (e) => {
    e.preventDefault();
    setMessage('Profile settings updated successfully (Demo).');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div style={{maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px'}}>
      <div className="glass-panel" style={{padding: '40px', borderRadius: '16px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px'}}>
          <div style={{width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-neon)'}}>
            <User size={28} style={{margin: 'auto'}} />
          </div>
          <div>
            <h2 style={{fontSize: '1.5rem', color: 'var(--text-main)'}}>Account Settings</h2>
            <p style={{color: 'var(--text-muted)'}}>Manage your professional profile and credentials</p>
          </div>
        </div>

        {message && <div style={{padding: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#6ee7b7', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(16, 185, 129, 0.2)'}}>{message}</div>}

        <form onSubmit={handleUpdate} style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)'}}>Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                style={{padding: '12px', borderRadius: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', outline: 'none'}}
              />
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)'}}>Email Address</label>
              <input 
                type="email" 
                value={user?.email} 
                disabled
                style={{padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', cursor: 'not-allowed'}}
              />
            </div>
          </div>

          <div style={{padding: '20px', background: 'rgba(56, 189, 248, 0.03)', borderRadius: '12px', border: '1px solid var(--accent-glow)', marginTop: '10px'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px'}}>
              <Shield size={18} color="var(--accent-neon)" />
              <h4 style={{color: 'var(--text-main)'}}>Security Status</h4>
            </div>
            <p style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>Your account is protected with a standard password and token-based API authentication.</p>
          </div>

          <button type="submit" className="premium-btn" style={{
            marginTop: '10px', 
            padding: '14px', 
            borderRadius: '8px', 
            background: 'linear-gradient(135deg, var(--accent-neon), var(--accent-indigo))', 
            color: 'white', 
            fontWeight: '700', 
            border: 'none', 
            cursor: 'pointer'
          }}>
            <Save size={18} style={{marginRight: '8px', verticalAlign: 'middle'}} />
            Save Profile Changes
          </button>
        </form>
      </div>

      <div className="glass-panel" style={{padding: '40px', borderRadius: '16px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px'}}>
          <div style={{width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444'}}>
            <Database size={28} style={{margin: 'auto'}} />
          </div>
          <div>
            <h2 style={{fontSize: '1.5rem', color: 'var(--text-main)'}}>System Info</h2>
            <p style={{color: 'var(--text-muted)'}}>Technical specifications of your deployment</p>
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)'}}>
            <span style={{color: 'var(--text-muted)'}}>Backend Engine</span>
            <span style={{color: 'var(--text-main)', fontWeight: '600'}}>Laravel 11.x</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)'}}>
            <span style={{color: 'var(--text-muted)'}}>Frontend Framework</span>
            <span style={{color: 'var(--text-main)', fontWeight: '600'}}>React 18 (Vite)</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px 0'}}>
            <span style={{color: 'var(--text-muted)'}}>Database</span>
            <span style={{color: 'var(--text-main)', fontWeight: '600'}}>MySQL / SQLite</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
