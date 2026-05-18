import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activity, ShieldCheck, ShieldAlert, Cpu, Calendar, Search } from 'lucide-react';
import styles from '../pages/Questions.module.css'; // Reusing common styles

const AiLogs = () => {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/ai-logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setLogs(data.data || []);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/ai-stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleSection}>
          <h2 className="glowing-text">AI Audit Explorer</h2>
          <p>Monitor AI provider performance and generation history</p>
        </div>
      </header>

      {stats && (
        <div className={styles.statsGrid} style={{gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '30px'}}>
          <div className={`${styles.statCard} glass-panel stat-card-glow`}>
            <div className={styles.statIcon}><Activity size={24} color="var(--accent-neon)" /></div>
            <div className={styles.statInfo}>
              <h3>Total Requests</h3>
              <p>{stats.total}</p>
            </div>
          </div>
          <div className={`${styles.statCard} glass-panel stat-card-glow`}>
            <div className={styles.statIcon}><ShieldCheck size={24} color="#10b981" /></div>
            <div className={styles.statInfo}>
              <h3>Success Rate</h3>
              <p>{stats.total > 0 ? Math.round((stats.success / stats.total) * 100) : 100}%</p>
            </div>
          </div>
          <div className={`${styles.statCard} glass-panel stat-card-glow`}>
            <div className={styles.statIcon}><ShieldAlert size={24} color="#ef4444" /></div>
            <div className={styles.statInfo}>
              <h3>Failed Requests</h3>
              <p>{stats.failed}</p>
            </div>
          </div>
          <div className={`${styles.statCard} glass-panel stat-card-glow`}>
            <div className={styles.statIcon}><Cpu size={24} color="var(--accent-indigo)" /></div>
            <div className={styles.statInfo}>
              <h3>Primary Provider</h3>
              <p>{stats.providers?.[0]?.provider || 'N/A'}</p>
            </div>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{padding: '20px', borderRadius: '16px'}}>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>TIMESTAMP</th>
                <th>PROVIDER</th>
                <th>TOPIC / DIFFICULTY</th>
                <th>COUNT</th>
                <th>STATUS</th>
                <th>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '40px'}}>Loading audit logs...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '40px'}}>No generation history found.</td></tr>
              ) : logs.map(log => (
                <tr key={log.id}>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <Calendar size={14} color="var(--text-muted)" />
                      {new Date(log.created_at).toLocaleString()}
                    </div>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px', 
                      borderRadius: '6px', 
                      background: log.provider === 'cache' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(129, 140, 248, 0.1)',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      color: log.provider === 'cache' ? 'var(--accent-neon)' : 'var(--accent-indigo)'
                    }}>
                      {log.provider}
                    </span>
                  </td>
                  <td>
                    <div style={{fontWeight: '600'}}>{log.topic}</div>
                    <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{log.difficulty}</div>
                  </td>
                  <td>{log.count}</td>
                  <td>
                    <span style={{
                      color: log.status === 'success' ? '#10b981' : '#ef4444',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {log.status === 'success' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                      {log.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                      {log.error_message || 'Generated successfully'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AiLogs;
