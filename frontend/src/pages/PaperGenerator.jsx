import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  FileText, 
  Settings, 
  Layout, 
  PieChart,
  ArrowRight,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Generator.module.css';

const PaperGenerator = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    subject_id: '',
    total_questions: 10,
    difficulties: {
      Easy: 40,
      Medium: 40,
      Hard: 20
    }
  });

  useEffect(() => {
    fetch('http://localhost:8000/api/subjects', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setSubjects(data));
  }, [token]);

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const handleDifficultyChange = (level, value) => {
    setFormData({
      ...formData,
      difficulties: {
        ...formData.difficulties,
        [level]: parseInt(value) || 0
      }
    });
  };

  const totalPercentage = Object.values(formData.difficulties).reduce((a, b) => a + b, 0);

  const handleSubmit = async () => {
    if (totalPercentage !== 100) return;
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/generate-paper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        // Redirect to a preview page (we'll build next)
        navigate(`/preview/${data.id}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wizardContainer}>
      <header className={styles.wizardHeader}>
        <h2>Exam Paper Wizard</h2>
        <p>Create a balanced and fair question paper in minutes</p>
      </header>

      <div className={styles.stepsIndicator}>
        <div className={`${styles.step} ${step >= 1 ? styles.activeStep : ''} ${step > 1 ? styles.completedStep : ''}`}>
          <div className={styles.stepCircle}>{step > 1 ? <CheckCircle2 size={20} /> : '1'}</div>
          <span className={styles.stepLabel}>Configuration</span>
        </div>
        <div className={`${styles.step} ${step >= 2 ? styles.activeStep : ''} ${step > 2 ? styles.completedStep : ''}`}>
          <div className={styles.stepCircle}>{step > 2 ? <CheckCircle2 size={20} /> : '2'}</div>
          <span className={styles.stepLabel}>Distribution</span>
        </div>
        <div className={`${styles.step} ${step >= 3 ? styles.activeStep : ''}`}>
          <div className={styles.stepCircle}>3</div>
          <span className={styles.stepLabel}>Generate</span>
        </div>
      </div>

      <div className={`${styles.card} glass-panel`}>
        {step === 1 && (
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Paper Title</label>
              <input 
                type="text" 
                className={styles.input}
                placeholder="e.g., Final Semester Mathematics 2024"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Target Subject</label>
              <select 
                className={styles.select}
                value={formData.subject_id}
                onChange={(e) => setFormData({...formData, subject_id: e.target.value})}
              >
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Total Number of Questions</label>
              <input 
                type="number" 
                className={styles.input}
                value={formData.total_questions}
                onChange={(e) => setFormData({...formData, total_questions: e.target.value})}
                min="1"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className={styles.formGrid}>
            <h3 style={{marginBottom: '10px'}}>Complexity Mix</h3>
            <p style={{color: 'var(--text-muted)', marginBottom: '15px'}}>Define the percentage distribution for each difficulty level. Must sum to 100%.</p>
            
            <div className={styles.distRow}>
              <div className={styles.distInfo}>
                <h4>Easy Questions</h4>
                <p>Fundamental concepts and direct applications</p>
              </div>
              <div className={styles.percentageInput}>
                <input 
                  type="number" 
                  className={styles.input} 
                  value={formData.difficulties.Easy}
                  onChange={(e) => handleDifficultyChange('Easy', e.target.value)}
                />
                <span>%</span>
              </div>
            </div>

            <div className={styles.distRow}>
              <div className={styles.distInfo}>
                <h4>Medium Questions</h4>
                <p>Intermediate problems requiring deeper analysis</p>
              </div>
              <div className={styles.percentageInput}>
                <input 
                  type="number" 
                  className={styles.input} 
                  value={formData.difficulties.Medium}
                  onChange={(e) => handleDifficultyChange('Medium', e.target.value)}
                />
                <span>%</span>
              </div>
            </div>

            <div className={styles.distRow}>
              <div className={styles.distInfo}>
                <h4>Hard Questions</h4>
                <p>Complex, critical thinking and advanced theory</p>
              </div>
              <div className={styles.percentageInput}>
                <input 
                  type="number" 
                  className={styles.input} 
                  value={formData.difficulties.Hard}
                  onChange={(e) => handleDifficultyChange('Hard', e.target.value)}
                />
                <span>%</span>
              </div>
            </div>

            <div style={{
              textAlign: 'right', 
              color: totalPercentage === 100 ? '#10b981' : '#ef4444',
              fontWeight: '700',
              marginTop: '10px'
            }}>
              Current Total: {totalPercentage}%
            </div>
          </div>
        )}

        {step === 3 && (
          <div className={styles.formGrid}>
            <h3>Ready to generate?</h3>
            <p style={{color: 'var(--text-muted)'}}>Review your settings before creating the final document.</p>
            
            <div style={{marginTop: '20px'}}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Subject</span>
                <span className={styles.summaryValue}>{subjects.find(s => s.id == formData.subject_id)?.name}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Total Questions</span>
                <span className={styles.summaryValue}>{formData.total_questions}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Easy / Med / Hard</span>
                <span className={styles.summaryValue}>
                  {formData.difficulties.Easy}% / {formData.difficulties.Medium}% / {formData.difficulties.Hard}%
                </span>
              </div>
            </div>

            <div style={{
              marginTop: '30px', 
              padding: '20px', 
              background: 'rgba(56, 189, 248, 0.05)', 
              borderRadius: '12px',
              border: '1px dashed var(--accent-neon)',
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              <Zap style={{color: 'var(--accent-neon)'}} />
              <p style={{fontSize: '0.9rem'}}>Our algorithm will now sample {formData.total_questions} unique questions from your vault to match these exact criteria.</p>
            </div>
          </div>
        )}

        <div className={styles.footer}>
          {step > 1 ? (
            <button className={styles.backBtn} onClick={handleBack}>
              <ChevronLeft size={18} style={{marginRight: '8px'}} />
              Back
            </button>
          ) : <div></div>}

          {step < 3 ? (
            <button 
              className={styles.nextBtn} 
              onClick={handleNext}
              disabled={step === 1 && (!formData.title || !formData.subject_id)}
            >
              Next Step
              <ChevronRight size={18} />
            </button>
          ) : (
            <button 
              className={styles.nextBtn} 
              onClick={handleSubmit}
              disabled={loading || totalPercentage !== 100}
            >
              {loading ? 'Building Paper...' : 'Generate Paper'}
              {!loading && <Zap size={18} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaperGenerator;
