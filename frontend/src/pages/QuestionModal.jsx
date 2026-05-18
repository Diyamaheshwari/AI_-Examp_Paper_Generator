import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Sparkles } from 'lucide-react';
import styles from './Questions.module.css';

const QuestionModal = ({ isOpen, onClose, onSave, token, subjects, initialData = null }) => {
  const [formData, setFormData] = useState({
    subject_id: '',
    topic_id: '',
    type: 'MCQ',
    difficulty: 'Medium',
    content: '',
    marks: 1,
    options: [{ content: '', is_correct: false }]
  });
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        subject_id: initialData.subject_id?.toString() || '',
        topic_id: initialData.topic_id?.toString() || '',
        options: initialData.options?.length > 0 ? initialData.options : [{ content: '', is_correct: false }]
      });
    } else {
      setFormData({
        subject_id: '',
        topic_id: '',
        type: 'MCQ',
        difficulty: 'Medium',
        content: '',
        marks: 1,
        options: [{ content: '', is_correct: false }]
      });
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (formData.subject_id) {
      fetch('http://localhost:8000/api/topics?subject_id=' + formData.subject_id, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setTopics(data));
    } else {
      setTopics([]);
    }
  }, [formData.subject_id, token]);

  if (!isOpen) return null;

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { content: '', is_correct: false }]
    });
  };

  const handleRemoveOption = (index) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index)
    });
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    if (field === 'is_correct') {
      newOptions.forEach((opt, i) => opt.is_correct = i === index);
    } else {
      newOptions[index][field] = value;
    }
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Clean data: parse marks and filter options
    const payload = {
      ...formData,
      marks: parseInt(formData.marks),
      options: formData.type === 'MCQ' 
        ? formData.options.filter(opt => opt.content.trim() !== '') 
        : []
    };

    try {
      const url = initialData 
        ? `http://localhost:8000/api/questions/${initialData.id}` 
        : 'http://localhost:8000/api/questions';
      
      const res = await fetch(url, {
        method: initialData ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onSave();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={`${styles.modalContent} glass-panel`}>
        <div className={styles.modalHeader}>
          <h2>{initialData ? 'Edit Question' : 'Add New Question'}</h2>
          <button onClick={onClose} className={styles.closeBtn}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Subject</label>
              <select 
                className={styles.select}
                value={formData.subject_id}
                onChange={(e) => setFormData({...formData, subject_id: e.target.value, topic_id: ''})}
                required
              >
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Topic</label>
              <select 
                className={styles.select}
                value={formData.topic_id}
                onChange={(e) => setFormData({...formData, topic_id: e.target.value})}
                required
                disabled={!formData.subject_id}
              >
                <option value="">Select Topic</option>
                {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Type</label>
              <select 
                className={styles.select}
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="MCQ">Multiple Choice (MCQ)</option>
                <option value="Subjective">Subjective / Theory</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Difficulty</label>
              <select 
                className={styles.select}
                value={formData.difficulty}
                onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label className={styles.label}>Question Content</label>
              <textarea 
                className={styles.textarea}
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                required
                placeholder="Write your question here..."
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Marks</label>
              <input 
                type="number" 
                className={styles.input}
                value={formData.marks}
                onChange={(e) => setFormData({...formData, marks: e.target.value})}
                min="1"
                required
              />
            </div>
          </div>

          {formData.type === 'MCQ' && (
            <div className={styles.optionsSection}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <label className={styles.label}>Options / Choices</label>
                <button type="button" onClick={handleAddOption} className={styles.secondaryBtn} style={{padding: '4px 12px', fontSize: '0.8rem'}}>
                  <Plus size={14} /> Add Option
                </button>
              </div>
              {formData.options.map((opt, idx) => (
                <div key={idx} className={styles.optionItem}>
                  <input 
                    type="radio" 
                    name="correct_opt" 
                    checked={opt.is_correct}
                    onChange={() => handleOptionChange(idx, 'is_correct', true)}
                  />
                  <input 
                    type="text" 
                    className={styles.input}
                    style={{flex: 1}}
                    value={opt.content}
                    onChange={(e) => handleOptionChange(idx, 'content', e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    required
                  />
                  {formData.options.length > 1 && (
                    <button type="button" onClick={() => handleRemoveOption(idx)} className={styles.actionBtn}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Saving Question...' : 'Save Question'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuestionModal;
