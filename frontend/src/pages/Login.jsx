import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import styles from './Auth.module.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <form className={styles.authCard} onSubmit={handleSubmit}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}><ShieldCheck size={48} /></div>
          <h2 className={styles.title}>Welcome Back</h2>
          <p className={styles.subtitle}>Sign in to your account</p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.formGroup}>
          <label className={styles.label}>Email Address</label>
          <input 
            type="email" 
            className={styles.input} 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            placeholder="admin@example.com"
          />
        </div>

        <div className={styles.formGroup}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <label className={styles.label}>Password</label>
            <Link to="/forgot-password" className={styles.link} style={{fontSize: '0.8rem', fontWeight: '500'}}>Forgot Password?</Link>
          </div>
          <input 
            type="password" 
            className={styles.input} 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className={styles.button} disabled={loading}>
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>

        <div className={styles.footer}>
          Don't have an account? 
          <Link to="/register" className={styles.link}>Create one now</Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
