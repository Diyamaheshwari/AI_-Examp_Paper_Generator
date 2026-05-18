import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Sparkles, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import QuestionModal from './QuestionModal';
import AiQuestionModal from './AiQuestionModal';
import styles from './Questions.module.css';

const Questions = () => {
  const { token } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('All');
  const [subjects, setSubjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const qRes = await fetch('http://localhost:8000/api/questions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const qData = await qRes.json();
      setQuestions(qData);

      // We'll also need subjects for filters
      const sRes = await fetch('http://localhost:8000/api/subjects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const sData = await sRes.json();
      setSubjects(sData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject === 'All' || q.subject?.name === filterSubject;
    return matchesSearch && matchesSubject;
  });

  const [editingQuestion, setEditingQuestion] = useState(null);

  const handleEdit = (question) => {
    setEditingQuestion(question);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      const res = await fetch(`http://localhost:8000/api/questions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleSection}>
          <h2>Question Vault</h2>
          <p>Manage and organize your examination questions</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.secondaryBtn} onClick={() => setIsAiModalOpen(true)}>
            <Sparkles size={18} />
            AI Generate
          </button>
          <button className={styles.primaryBtn} onClick={() => { setEditingQuestion(null); setIsModalOpen(true); }}>
            <Plus size={18} />
            Add Question
          </button>
        </div>
      </header>

      <QuestionModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingQuestion(null); }} 
        onSave={fetchData}
        token={token}
        subjects={subjects}
        initialData={editingQuestion}
      />

      <AiQuestionModal 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
        onSave={fetchData}
        token={token}
        subjects={subjects}
      />

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.statIcon}><BookOpen size={24} className="glowing-text" /></div>
          <div className={styles.statInfo}>
            <h3>Total Questions</h3>
            <p>{questions.length}</p>
          </div>
        </div>
        <div className={`${styles.statCard} glass-panel stat-card-glow`}>
          <div className={styles.statIcon} style={{color: '#10b981', background: 'rgba(16, 185, 129, 0.1)'}}><Plus size={24} className="glowing-text" /></div>
          <div className={styles.statInfo}>
            <h3>Subjects</h3>
            <p>{subjects.length}</p>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{padding: '20px', borderRadius: '12px'}}>
        <div style={{display: 'flex', gap: '16px', marginBottom: '20px'}}>
          <div style={{position: 'relative', flex: 1}}>
            <Search style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)'}} size={18} />
            <input 
              type="text" 
              placeholder="Search questions..." 
              className={styles.input}
              style={{paddingLeft: '40px', width: '100%'}}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className={styles.select}
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
          >
            <option value="All">All Subjects</option>
            {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>CONTENT</th>
                <th>SUBJECT / TOPIC</th>
                <th>DIFFICULTY</th>
                <th>TYPE</th>
                <th>MARKS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '40px'}}>Loading questions...</td></tr>
              ) : filteredQuestions.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '40px'}}>No questions found.</td></tr>
              ) : filteredQuestions.map(q => (
                <tr key={q.id}>
                  <td>
                    <div className={styles.questionContent}>{q.content}</div>
                  </td>
                  <td>
                    <div style={{fontWeight: '600'}}>{q.subject?.name}</div>
                    <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{q.topic?.name}</div>
                  </td>
                  <td>
                    <span className={`${styles.difficultyTap} ${styles[q.difficulty.toLowerCase()]}`}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td><span className={styles.typeTag}>{q.type}</span></td>
                  <td style={{fontWeight: '700', color: 'var(--accent-neon)'}}>{q.marks}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button className={styles.actionBtn} onClick={() => handleEdit(q)}><Edit2 size={16} /></button>
                      <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(q.id)}><Trash2 size={16} /></button>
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

export default Questions;
