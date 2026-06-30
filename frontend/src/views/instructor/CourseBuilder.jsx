import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Paper, Button, Stack, List, ListItem,
  IconButton, Accordion, AccordionSummary, AccordionDetails, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Alert, Divider, Chip
} from '@mui/material';
import { useParams, Link } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import QuizIcon from '@mui/icons-material/Quiz';
import ListIcon from '@mui/icons-material/List';
import api from '../../api';

const CourseBuilder = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Dialog open states
  const [activeDialog, setActiveDialog] = useState(null); // 'section' | 'lesson' | 'quiz' | 'question'
  const [editMode, setEditMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null); // section/lesson/quiz/question being edited or parent item
  
  // Forms states
  const [sectionForm, setSectionForm] = useState({ title: '', order: 1 });
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', video_url: '', order: 1 });
  const [quizForm, setQuizForm] = useState({ title: '', passing_score: 70 });
  const [questionForm, setQuestionForm] = useState({
    type: 'multiple_choice', text: '', choicesString: '', correct_answer: '', points: 10, explanation: ''
  });

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      setCourse(res.data);
    } catch (err) {
      console.error('fetchCourseDetails error:', err);
    }
  };

  const handleCloseDialog = () => {
    setActiveDialog(null);
    setEditMode(false);
    setSelectedItem(null);
    setErrorMsg('');
  };

  // --- SECTION CRUD ---
  const handleOpenSectionDialog = (section = null) => {
    if (section) {
      setEditMode(true);
      setSelectedItem(section);
      setSectionForm({ title: section.title, order: section.order });
    } else {
      setSectionForm({ title: '', order: (course?.Sections?.length || 0) + 1 });
    }
    setActiveDialog('section');
  };

  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/courses/sections/${selectedItem.id}`, sectionForm);
      } else {
        await api.post('/courses/sections/create', { ...sectionForm, course_id: courseId });
      }
      fetchCourseDetails();
      handleCloseDialog();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit section');
    }
  };

  const handleDeleteSection = async (sectionId) => {
    if (window.confirm('Are you sure you want to delete this section and all its contents?')) {
      try {
        await api.delete(`/courses/sections/${sectionId}`);
        fetchCourseDetails();
      } catch (err) {
        console.error('Delete section failed:', err);
      }
    }
  };

  // --- LESSON CRUD ---
  const handleOpenLessonDialog = (section, lesson = null) => {
    setSelectedItem(section);
    if (lesson) {
      setEditMode(true);
      // We borrow selectedItem for lesson in editMode, let's keep references clean
      setSelectedItem({ section, lesson });
      setLessonForm({
        title: lesson.title,
        content: lesson.content || '',
        video_url: lesson.video_url || '',
        order: lesson.order
      });
    } else {
      setLessonForm({ title: '', content: '', video_url: '', order: (section.Lessons?.length || 0) + 1 });
    }
    setActiveDialog('lesson');
  };

  const handleLessonSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/courses/lessons/${selectedItem.lesson.id}`, lessonForm);
      } else {
        await api.post('/courses/lessons/create', { ...lessonForm, section_id: selectedItem.id });
      }
      fetchCourseDetails();
      handleCloseDialog();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit lesson');
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (window.confirm('Delete this lesson?')) {
      try {
        await api.delete(`/courses/lessons/${lessonId}`);
        fetchCourseDetails();
      } catch (err) {
        console.error('Delete lesson failed:', err);
      }
    }
  };

  // --- QUIZ CRUD ---
  const handleOpenQuizDialog = (section, quiz = null) => {
    setSelectedItem(section);
    if (quiz) {
      setEditMode(true);
      setSelectedItem({ section, quiz });
      setQuizForm({ title: quiz.title, passing_score: quiz.passing_score });
    } else {
      setQuizForm({ title: '', passing_score: 70 });
    }
    setActiveDialog('quiz');
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/courses/quizzes/${selectedItem.quiz.id}`, quizForm);
      } else {
        await api.post('/courses/quizzes/create', { ...quizForm, section_id: selectedItem.id });
      }
      fetchCourseDetails();
      handleCloseDialog();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit quiz');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm('Delete this quiz?')) {
      try {
        await api.delete(`/courses/quizzes/${quizId}`);
        fetchCourseDetails();
      } catch (err) {
        console.error('Delete quiz failed:', err);
      }
    }
  };

  // --- QUESTION CRUD ---
  const handleOpenQuestionDialog = (quiz, question = null) => {
    setSelectedItem(quiz);
    if (question) {
      setEditMode(true);
      setSelectedItem({ quiz, question });
      setQuestionForm({
        type: question.type,
        text: question.text,
        choicesString: question.choices ? question.choices.join('\n') : '',
        correct_answer: question.correct_answer,
        points: question.points || 10,
        explanation: question.explanation || ''
      });
    } else {
      setQuestionForm({
        type: 'multiple_choice', text: '', choicesString: '', correct_answer: '', points: 10, explanation: ''
      });
    }
    setActiveDialog('question');
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    try {
      const choices = questionForm.choicesString.split('\n').map((c) => c.trim()).filter((c) => c);
      if (choices.length === 0) {
        setErrorMsg('Please enter choices, one per line');
        return;
      }
      const payload = {
        type: questionForm.type,
        text: questionForm.text,
        choices,
        correct_answer: questionForm.correct_answer,
        points: parseInt(questionForm.points),
        explanation: questionForm.explanation
      };

      if (editMode) {
        await api.put(`/courses/questions/${selectedItem.question.id}`, payload);
      } else {
        await api.post('/courses/questions/create', { ...payload, quiz_id: selectedItem.id });
      }
      fetchCourseDetails();
      handleCloseDialog();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit question');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm('Delete this question?')) {
      try {
        await api.delete(`/courses/questions/${questionId}`);
        fetchCourseDetails();
      } catch (err) {
        console.error('Delete question failed:', err);
      }
    }
  };

  if (!course) return <Typography sx={{ p: 4 }}>Loading outline builder...</Typography>;

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header controls */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 5 }}>
        <Button variant="outlined" startIcon={<ArrowBackIcon />} component={Link} to="/instructor" sx={{ borderRadius: 4 }}>
          Back to Studio
        </Button>
        <Chip label={`STATUS: ${course.status.toUpperCase()}`} color="info" />
      </Stack>

      <Paper sx={{ p: 4, borderRadius: 5, mb: 5 }}>
        <Typography variant="h4" gutterBottom sx={{ fontFamily: 'Fredoka' }}>{course.title}</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>{course.description}</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenSectionDialog()}
          sx={{ borderRadius: 4 }}
        >
          Add New Section
        </Button>
      </Paper>

      {/* Sections Accordions */}
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>Course Outline</Typography>
      {(!course.Sections || course.Sections.length === 0) ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="body1" color="text.secondary">
            No sections added to this course yet. Click "Add New Section" to begin.
          </Typography>
        </Paper>
      ) : (
        course.Sections.map((section) => (
          <Accordion key={section.id} sx={{ mb: 2, borderRadius: '12px !important', overflow: 'hidden' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ width: '100%', pr: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Section {section.order}: {section.title}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleOpenSectionDialog(section); }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 4, pb: 4 }}>
              {/* Actions */}
              <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
                <Button size="small" startIcon={<AddIcon />} onClick={() => handleOpenLessonDialog(section)}>
                  Add Lesson
                </Button>
                <Button size="small" startIcon={<AddIcon />} color="warning" onClick={() => handleOpenQuizDialog(section)}>
                  Add Quiz
                </Button>
              </Stack>

              {/* Section Contents List */}
              <List disablePadding>
                {section.Lessons?.map((lesson) => (
                  <ListItem
                    key={lesson.id}
                    divider
                    secondaryAction={
                      <Stack direction="row" spacing={1}>
                        <IconButton size="small" onClick={() => handleOpenLessonDialog(section, lesson)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteLesson(lesson.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    }
                  >
                    <ListItemIcon><PlayCircleOutlineIcon /></ListItemIcon>
                    <ListItemText primary={lesson.title} secondary="Lesson" />
                  </ListItem>
                ))}

                {section.Quizzes?.map((quiz) => (
                  <Box key={quiz.id} sx={{ bgcolor: 'rgba(245, 158, 11, 0.03)', borderRadius: 3, p: 2, mt: 2, border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <QuizIcon color="warning" />
                        <Typography variant="body1" sx={{ fontWeight: 600, color: 'warning.dark' }}>
                          Quiz: {quiz.title} (Passing Score: {quiz.passing_score}%)
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={1}>
                        <IconButton size="small" onClick={() => handleOpenQuestionDialog(quiz)}>
                          <AddIcon fontSize="small" color="warning" />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleOpenQuizDialog(section, quiz)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteQuiz(quiz.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Stack>

                    {/* Quiz Questions List */}
                    {quiz.Questions && quiz.Questions.length > 0 && (
                      <List sx={{ pl: 4, mt: 1 }}>
                        {quiz.Questions.map((q, qIdx) => (
                          <ListItem
                            key={q.id}
                            divider
                            secondaryAction={
                              <Stack direction="row" spacing={1}>
                                <IconButton size="small" onClick={() => handleOpenQuestionDialog(quiz, q)}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" color="error" onClick={() => handleDeleteQuestion(q.id)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Stack>
                            }
                          >
                            <ListItemIcon><ListIcon /></ListItemIcon>
                            <ListItemText
                              primary={`Q${qIdx + 1}: ${q.text}`}
                              secondary={`Correct: ${q.correct_answer} | Points: ${q.points}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </Box>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        ))
      )}

      {/* dialogs */}

      {/* Section Dialog */}
      <Dialog open={activeDialog === 'section'} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle>{editMode ? 'Edit Section' : 'Create Section'}</DialogTitle>
        <Box component="form" onSubmit={handleSectionSubmit}>
          <DialogContent>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            <TextField
              label="Section Title"
              required
              fullWidth
              value={sectionForm.title}
              onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Order number"
              type="number"
              required
              fullWidth
              value={sectionForm.order}
              onChange={(e) => setSectionForm({ ...sectionForm, order: parseInt(e.target.value) })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Lesson Dialog */}
      <Dialog open={activeDialog === 'lesson'} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Lesson' : 'Create Lesson'}</DialogTitle>
        <Box component="form" onSubmit={handleLessonSubmit}>
          <DialogContent>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            <TextField
              label="Lesson Title"
              required
              fullWidth
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Lesson Content Text (Markdown supported)"
              required
              fullWidth
              multiline
              rows={4}
              value={lessonForm.content}
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Video Embed URL (Optional)"
              fullWidth
              value={lessonForm.video_url}
              placeholder="e.g. https://www.youtube.com/embed/dQw4w9WgXcQ"
              onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Order"
              type="number"
              required
              fullWidth
              value={lessonForm.order}
              onChange={(e) => setLessonForm({ ...lessonForm, order: parseInt(e.target.value) })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Quiz Dialog */}
      <Dialog open={activeDialog === 'quiz'} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle>{editMode ? 'Edit Quiz' : 'Create Quiz'}</DialogTitle>
        <Box component="form" onSubmit={handleQuizSubmit}>
          <DialogContent>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            <TextField
              label="Quiz Title"
              required
              fullWidth
              value={quizForm.title}
              onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Passing Score (%)"
              type="number"
              required
              fullWidth
              value={quizForm.passing_score}
              onChange={(e) => setQuizForm({ ...quizForm, passing_score: parseInt(e.target.value) })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Question Dialog */}
      <Dialog open={activeDialog === 'question'} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Question' : 'Add Question'}</DialogTitle>
        <Box component="form" onSubmit={handleQuestionSubmit}>
          <DialogContent>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

            <TextField
              select
              label="Question Type"
              required
              fullWidth
              value={questionForm.type}
              onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value })}
              sx={{ mb: 3 }}
            >
              <MenuItem value="multiple_choice">Multiple Choice</MenuItem>
              <MenuItem value="true_false">True/False</MenuItem>
              <MenuItem value="image_question">Image-based Question</MenuItem>
            </TextField>

            <TextField
              label="Question Text"
              required
              fullWidth
              value={questionForm.text}
              onChange={(e) => setQuestionForm({ ...questionForm, text: e.target.value })}
              sx={{ mb: 3 }}
            />

            <TextField
              label="Choices (One choice per line)"
              required
              fullWidth
              multiline
              rows={4}
              value={questionForm.choicesString}
              onChange={(e) => setQuestionForm({ ...questionForm, choicesString: e.target.value })}
              placeholder="Choice A&#10;Choice B&#10;Choice C"
              sx={{ mb: 3 }}
            />

            <TextField
              label="Correct Answer (Must match one of the choices exactly)"
              required
              fullWidth
              value={questionForm.correct_answer}
              onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
              sx={{ mb: 3 }}
            />

            <TextField
              label="Explanation for correction"
              fullWidth
              multiline
              rows={2}
              value={questionForm.explanation}
              onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
              sx={{ mb: 3 }}
            />

            <TextField
              label="Question Points"
              type="number"
              required
              fullWidth
              value={questionForm.points}
              onChange={(e) => setQuestionForm({ ...questionForm, points: parseInt(e.target.value) })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default CourseBuilder;
