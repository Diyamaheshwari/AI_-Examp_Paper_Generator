import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Download, Printer, ArrowLeft, Loader2, GripVertical, Settings2, BookOpen, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import styles from './PaperPreview.module.css';

const PaperPreview = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [paper, setPaper] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Customization state
  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState({
    institution_name: 'EXAMGEN ACADEMY',
    time_allowed: '3 Hours',
    instructions: 'Answer all questions. For MCQ, choose the most appropriate answer.',
    watermark: 'CONFIDENTIAL',
    title: ''
  });

  useEffect(() => {
    fetchPaper();
  }, [id, token]);

  const fetchPaper = () => {
    setLoading(true);
    fetch(`http://localhost:8000/api/papers/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setPaper(data);
      // Map questions to include pivot marks if they exist
      const qList = (data.questions || []).map(q => ({
        ...q,
        customMarks: q.pivot?.marks !== null ? q.pivot?.marks : q.marks
      }));
      setQuestions(qList);
      setConfig({
        ...config,
        title: data.title || '',
        time_allowed: data.duration || '3 Hours',
        instructions: data.instructions || 'Answer all questions.',
      });
      setLoading(false);
    });
  };

  const handleMarksChange = (idx, value) => {
    const newQuestions = [...questions];
    newQuestions[idx].customMarks = parseInt(value) || 0;
    setQuestions(newQuestions);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    const items = Array.from(questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setQuestions(items);
  };

  const saveChanges = async () => {
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:8000/api/papers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: config.title,
          duration: config.time_allowed,
          instructions: config.instructions,
          questions: questions.map((q, idx) => ({
            id: q.id,
            marks: q.customMarks,
            sort_order: idx
          }))
        })
      });
      if (res.ok) {
        const updatedData = await res.json();
        setPaper(updatedData);
        alert('Paper updated successfully!');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    const params = new URLSearchParams({
      token,
      institution_name: config.institution_name,
      watermark: config.watermark
    });
    window.open(`http://localhost:8000/api/papers/${id}/download?${params.toString()}`, '_blank');
  };

  const handleDownloadAnswerKey = () => {
    const params = new URLSearchParams({
      token,
      institution_name: config.institution_name,
    });
    window.open(`http://localhost:8000/api/papers/${id}/answer-key?${params.toString()}`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh'}}>
        <Loader2 className="spin" size={48} color="var(--accent-neon)" />
      </div>
    );
  }

  if (!paper) return <div>Paper not found.</div>;

  return (
    <div style={{paddingBottom: '120px'}}>
      <div className={styles.topActions}>
        <button onClick={() => navigate('/generator')} className={styles.backBtn}>
          <ArrowLeft size={18} /> Back to Vault
        </button>
        <div style={{display: 'flex', gap: '12px'}}>
          <button onClick={() => setShowSettings(!showSettings)} className={`${styles.actionBtn} ${showSettings ? styles.active : ''}`}>
            <Settings2 size={18} />
            {showSettings ? 'Hide Settings' : 'Customize Header'}
          </button>
          <button onClick={saveChanges} className={styles.saveBtn} disabled={saving}>
            {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </div>

      {showSettings && (
        <div className={`${styles.settingsPanel} glass-panel`}>
          <h3>Paper Configuration</h3>
          <div className={styles.settingsGrid}>
            <div className={styles.field} style={{gridColumn: 'span 2'}}>
              <label>Exam / Paper Title</label>
              <input 
                type="text" 
                value={config.title} 
                onChange={(e) => setConfig({...config, title: e.target.value})}
              />
            </div>
            <div className={styles.field}>
              <label>Institution Name</label>
              <input 
                type="text" 
                value={config.institution_name} 
                onChange={(e) => setConfig({...config, institution_name: e.target.value})}
              />
            </div>
            <div className={styles.field}>
              <label>Exam Duration</label>
              <input 
                type="text" 
                value={config.time_allowed} 
                onChange={(e) => setConfig({...config, time_allowed: e.target.value})}
              />
            </div>
            <div className={styles.field}>
              <label>PDF Watermark</label>
              <input 
                type="text" 
                placeholder="e.g. DRAFT, CONFIDENTIAL"
                value={config.watermark} 
                onChange={(e) => setConfig({...config, watermark: e.target.value})}
              />
            </div>
            <div className={styles.field} style={{gridColumn: 'span 3'}}>
              <label>General Instructions</label>
              <textarea 
                value={config.instructions} 
                onChange={(e) => setConfig({...config, instructions: e.target.value})}
              />
            </div>
          </div>
        </div>
      )}

      <div className={styles.paperContainer}>
        {config.watermark && (
          <div className={styles.watermark}>{config.watermark}</div>
        )}
        <div className={styles.paperHeader}>
          <div className={styles.institutionName}>{config.institution_name}</div>
          <div className={styles.examTitle}>{config.title}</div>
          <div className={styles.metaInfo}>
            <span>Subject: {questions[0]?.subject?.name || 'N/A'}</span>
            <span>Total Marks: {questions.reduce((acc, q) => acc + (q.customMarks || 0), 0)}</span>
            <span>Time: {config.time_allowed}</span>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.instructionsBlock}>
            <strong>Instructions:</strong> {config.instructions}
          </div>
          
          <div className={styles.divider}></div>
          
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="questions">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef}>
                  {questions.map((q, idx) => (
                    <Draggable key={q.id.toString()} draggableId={q.id.toString()} index={idx}>
                      {(provided, snapshot) => (
                        <div 
                          ref={provided.innerRef} 
                          {...provided.draggableProps}
                          className={`${styles.questionItem} ${snapshot.isDragging ? styles.dragging : ''}`}
                        >
                          <div className={styles.dragHandle} {...provided.dragHandleProps}>
                            <GripVertical size={16} />
                          </div>
                          <div className={styles.questionMain}>
                            <div className={styles.questionHeader}>
                              <span className={styles.qNum}>{idx + 1}.</span>
                              <div className={styles.questionContent}>{q.content}</div>
                              <div className={styles.marksEdit}>
                                <input 
                                  type="number" 
                                  value={q.customMarks} 
                                  onChange={(e) => handleMarksChange(idx, e.target.value)}
                                  className={styles.marksInput}
                                />
                                <span style={{fontSize: '0.8rem'}}>Marks</span>
                              </div>
                            </div>
                            
                            {q.type === 'MCQ' && q.options && (
                              <div className={styles.optionsGrid}>
                                {q.options.map((opt, oIdx) => (
                                  <div key={opt.id} className={styles.option}>
                                    <span className={styles.optionLabel}>{String.fromCharCode(97 + oIdx)})</span>
                                    <span>{opt.content}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        <div className={styles.paperFooter}>
          *** End of Question Paper ***
        </div>
      </div>

      <div className={styles.previewActions}>
        <button onClick={handlePrint} className={styles.actionBtn}>
          <Printer size={18} /> Print
        </button>
        <button onClick={handleDownloadAnswerKey} className={styles.actionBtn} style={{borderColor: 'var(--accent-indigo)', color: 'var(--accent-indigo)'}}>
          <BookOpen size={18} /> Answer Key
        </button>
        <button onClick={handleDownload} className={`${styles.actionBtn} ${styles.downloadBtn}`}>
          <Download size={18} /> Download PDF
        </button>
      </div>
    </div>
  );
};

export default PaperPreview;
