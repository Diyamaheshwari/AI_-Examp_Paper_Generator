import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  BookOpen, 
  Users, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  Zap,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/stats', {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    })
    .then(res => {
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to fetch stats');
      }
      return res.json();
    })
    .then(data => {
      if (data) {
        setStats(data);
        setLoading(false);
      }
    })
    .catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, [token]);

  if (loading || !stats) {
    return <div style={{padding: '40px', textAlign: 'center'}}>Calculating metrics...</div>;
  }

  const maxQuestions = Math.max(...Object.values(stats.difficulty_dist), 1);

  return (
    <div className={styles.container}>
      <header className={styles.welcomeSection}>
        <h2>Welcome back, {user.name}!</h2>
        <p>Here is what's happening with your exam vault today.</p>
      </header>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.iconWrapper}><BookOpen size={24} className="glowing-text" /></div>
          <div className={styles.statContent}>
            <h3>Total Questions</h3>
            <div className={styles.statValue}>{stats.total_questions}</div>
          </div>
        </div>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.iconWrapper} style={{color: 'var(--accent-indigo)'}}><FileText size={24} className="glowing-text" /></div>
          <div className={styles.statContent}>
            <h3>Papers Generated</h3>
            <div className={styles.statValue}>{stats.total_papers}</div>
          </div>
        </div>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.iconWrapper} style={{color: '#10b981'}}><Zap size={24} className="glowing-text" /></div>
          <div className={styles.statContent}>
            <h3>Total Subjects</h3>
            <div className={styles.statValue}>{stats.total_subjects}</div>
          </div>
        </div>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.iconWrapper} style={{color: 'var(--accent-neon)'}}><Sparkles size={24} className="glowing-text" /></div>
          <div className={styles.statContent}>
            <h3>AI Efficiency</h3>
            <div className={styles.statValue}>{stats.ai_generations} <span style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>( {stats.ai_success_rate}% Success )</span></div>
          </div>
        </div>
      </div>

      <div className={styles.mainGrid}>
        <div className={`${styles.paperList} glass-panel`}>
          <div className={styles.sectionHeader}>
            <h3>Recent Question Papers</h3>
            <Link to="/generator" className={styles.viewAll}>Generate New</Link>
          </div>
          
          {stats.recent_papers.map(paper => (
            <Link to={`/preview/${paper.id}`} key={paper.id} className={styles.paperItem}>
              <div className={styles.paperInfo}>
                <div className={styles.paperIcon}><FileText size={20} /></div>
                <div className={styles.paperMeta}>
                  <h4>{paper.title}</h4>
                  <p>{paper.questions[0]?.subject?.name} • {paper.total_questions} Questions</p>
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </Link>
          ))}
          
          {stats.recent_papers.length === 0 && (
            <p style={{textAlign: 'center', color: 'var(--text-muted)', padding: '20px'}}>No papers generated yet.</p>
          )}
        </div>

        <div className={`${styles.difficultyChart} glass-panel`}>
          <div className={styles.sectionHeader}>
            <h3>Complexity Spread</h3>
            <BarChart3 size={20} color="var(--text-muted)" />
          </div>
          
          <div className={styles.chartContainer}>
            {Object.entries(stats.difficulty_dist).map(([level, count]) => (
              <div className={styles.chartBar} key={level}>
                <div className={styles.barLabel}>
                  <span>{level}</span>
                  <span>{count}</span>
                </div>
                <div className={styles.barTrack}>
                  <div 
                    className={styles.barFill} 
                    style={{
                      width: `${(count / maxQuestions) * 100}%`,
                      background: level === 'Easy' ? '#10b981' : (level === 'Medium' ? '#f59e0b' : '#ef4444')
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div style={{marginTop: '30px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', fontSize: '0.85rem'}}>
            <p style={{color: 'var(--text-muted)'}}>
              <TrendingUp size={14} style={{marginRight: '8px', color: 'var(--accent-neon)'}} /> 
              Your vault is most balanced in <strong>Medium</strong> difficulty questions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
