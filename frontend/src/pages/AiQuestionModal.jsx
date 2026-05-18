import React, { useState, useEffect } from 'react';
import { X, Sparkles, Save, RefreshCw, Layers } from 'lucide-react';
import styles from './Questions.module.css';

const AiQuestionModal = ({ isOpen, onClose, onSave, token, subjects }) => {
  const [config, setConfig] = useState({
    subject_id: '',
    topic_id: '',
    type: 'MCQ',
    difficulty: 'Medium',
    count: 1
  });
  const [topics, setTopics] = useState([]);
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (config.subject_id) {
      fetch('http://localhost:8000/api/topics?subject_id=' + config.subject_id, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setTopics(data));
    } else {
      setTopics([]);
    }
  }, [config.subject_id, token]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!config.subject_id || !config.topic_id) return;
    setLoading(true);
    setGeneratedQuestions([]);
    setError(null);
    try {
      const res = await fetch('http://localhost:8000/api/generate-ai-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(config)
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedQuestions(Array.isArray(data) ? data : [data]);
      } else {
        setError(data.error || 'Failed to generate questions');
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAll = async () => {
    if (generatedQuestions.length === 0) return;
    setSaving(true);
    try {
      // Save questions sequentially for simplicity, or we could add a bulk endpoint
      for (const question of generatedQuestions) {
        const res = await fetch('http://localhost:8000/api/questions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            ...question,
            subject_id: config.subject_id,
            topic_id: config.topic_id
          })
        });
        if (!res.ok) throw new Error('Failed to save one or more questions');
      }
      onSave();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Error saving questions: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeGeneratedQuestion = (index) => {
    setGeneratedQuestions(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={`${styles.modalContent} glass-panel`} style={{maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto'}}>
        <div className={styles.modalHeader}>
          <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <Sparkles className="glowing-text" size={24} style={{color: 'var(--accent-neon)'}} />
            <h2>Advanced AI Question Generator</h2>
          </div>
          <button onClick={onClose} className={styles.closeBtn}><X size={24} /></button>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Subject</label>
            <select 
              className={styles.select}
              value={config.subject_id}
              onChange={(e) => setConfig({...config, subject_id: e.target.value, topic_id: ''})}
            >
              <option value="">Select Subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Topic</label>
            <select 
              className={styles.select}
              value={config.topic_id}
              onChange={(e) => setConfig({...config, topic_id: e.target.value})}
              disabled={!config.subject_id}
            >
              <option value="">Select Topic</option>
              {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Type</label>
            <select className={styles.select} value={config.type} onChange={(e) => setConfig({...config, type: e.target.value})}>
              <option value="MCQ">MCQ</option>
              <option value="Subjective">Subjective</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Difficulty</label>
            <select className={styles.select} value={config.difficulty} onChange={(e) => setConfig({...config, difficulty: e.target.value})}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Question Count (1-5)</label>
            <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
              <input 
                type="range" 
                min="1" 
                max="5" 
                value={config.count} 
                onChange={(e) => setConfig({...config, count: parseInt(e.target.value)})}
                style={{flex: 1}}
              />
              <span style={{fontWeight: 'bold', color: 'var(--accent-neon)', width: '20px'}}>{config.count}</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handleGenerate} 
          className={styles.primaryBtn} 
          style={{width: '100%', justifyContent: 'center', margin: '20px 0'}}
          disabled={loading || !config.topic_id}
        >
          {loading ? <RefreshCw className="spin" size={20} /> : <Sparkles size={20} />}
          {loading ? 'Processing with AI...' : `Generate ${config.count} Question${config.count > 1 ? 's' : ''}`}
        </button>

        {error && (
          <div className="glass-panel" style={{padding: '15px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px', margin: '20px 0'}}>
            <p style={{color: '#ef4444', margin: 0}}>{error}</p>
          </div>
        )}

        {generatedQuestions.length > 0 && (
          <div style={{marginTop: '20px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
              <h3 style={{color: 'var(--accent-neon)', display: 'flex', alignItems: 'center', gap: '8px'}}>
                <Layers size={20} /> Generated Results ({generatedQuestions.length})
              </h3>
              <button onClick={handleSaveAll} className={styles.submitBtn} disabled={saving} style={{padding: '8px 20px'}}>
                <Save size={18} style={{marginRight: '8px'}} />
                {saving ? 'Saving...' : 'Add All to Vault'}
              </button>
            </div>
            
            <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              {generatedQuestions.map((q, qIdx) => (
                <div key={qIdx} className="glass-panel" style={{padding: '15px', background: 'rgba(255,255,255,0.02)', position: 'relative'}}>
                  <button 
                    onClick={() => removeGeneratedQuestion(qIdx)}
                    style={{position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer'}}
                  >
                    <X size={16} />
                  </button>
                  <p style={{marginBottom: '10px', paddingRight: '20px', fontWeight: '500'}}>{qIdx + 1}. {q.content}</p>
                  
                  {q.type === 'MCQ' && q.options && (
                    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '5px'}}>
                      {q.options.map((opt, idx) => (
                        <div key={idx} style={{padding: '6px 10px', background: opt.is_correct ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.03)', borderRadius: '6px', border: opt.is_correct ? '1px solid #10b981' : '1px solid transparent', fontSize: '0.9rem'}}>
                          {opt.is_correct && <span style={{color: '#10b981', marginRight: '6px'}}>✓</span>}
                          {opt.content}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiQuestionModal;
