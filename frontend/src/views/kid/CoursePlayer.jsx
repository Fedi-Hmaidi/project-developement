import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Paper, Stack, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Divider, Button, Card, CardContent, Radio, RadioGroup,
  FormControlLabel, Alert, TextField, Rating, Tab, Tabs, Chip, Collapse
} from '@mui/material';
import { useParams, Link } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import QuizIcon from '@mui/icons-material/Quiz';
import ForumIcon from '@mui/icons-material/Forum';
import StarIcon from '@mui/icons-material/Star';
import CelebrationIcon from '@mui/icons-material/Celebration';
import SendIcon from '@mui/icons-material/Send';
import api from '../../api';

const CoursePlayer = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [activeItem, setActiveItem] = useState(null); // { type: 'lesson'|'quiz', data: object }
  const [enrollment, setEnrollment] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);

  // Tabs
  const [currentTab, setCurrentTab] = useState(0);

  // Forum State
  const [forumQuestions, setForumQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState({ title: '', content: '' });

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  // Quiz Player State
  const [quizDetails, setQuizDetails] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionId: answerText }
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState('');

  useEffect(() => {
    fetchCourseDetails();
    fetchForumQuestions();
    fetchReviews();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      setCourse(res.data);

      // Find progress from current user's enrollments
      const enrollRes = await api.get('/courses/my/enrollments');
      const currentEnroll = enrollRes.data.find((e) => e.course_id === courseId);
      if (currentEnroll) {
        setEnrollment(currentEnroll);
        // Extract completed lessons
        if (currentEnroll.LessonProgresses) {
          const completed = currentEnroll.LessonProgresses
            .filter((p) => p.status === 'completed')
            .map((p) => p.lesson_id);
          setCompletedLessons(completed);
        }
      }

      // Auto-select first lesson
      if (res.data.Sections && res.data.Sections.length > 0) {
        const firstSection = res.data.Sections[0];
        if (firstSection.Lessons && firstSection.Lessons.length > 0) {
          setActiveItem({ type: 'lesson', data: firstSection.Lessons[0] });
          // Log lesson start progress
          api.post(`/courses/lessons/${firstSection.Lessons[0].id}/progress`, { status: 'started' });
        }
      }
    } catch (err) {
      console.error('fetchCourseDetails error:', err);
    }
  };

  const fetchForumQuestions = async () => {
    try {
      const res = await api.get(`/courses/${courseId}/questions`);
      setForumQuestions(res.data);
    } catch (err) {
      console.error('fetchForumQuestions error:', err);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/courses/${courseId}/reviews`);
      setReviews(res.data);
    } catch (err) {
      console.error('fetchReviews error:', err);
    }
  };

  const handleSelectLesson = (lesson) => {
    setActiveItem({ type: 'lesson', data: lesson });
    setQuizDetails(null);
    setQuizResult(null);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    // Mark as started
    api.post(`/courses/lessons/${lesson.id}/progress`, { status: 'started' });
  };

  const handleSelectQuiz = async (quiz) => {
    try {
      const res = await api.get(`/courses/quizzes/${quiz.id}`);
      setQuizDetails(res.data);
      setActiveItem({ type: 'quiz', data: res.data });
      setQuizResult(null);
      setSelectedAnswers({});
      setCurrentQuestionIndex(0);
      setQuizError('');
    } catch (err) {
      console.error('Fetch quiz error:', err);
    }
  };

  // Mark Lesson Completed
  const handleMarkLessonCompleted = async (lessonId) => {
    try {
      await api.post(`/courses/lessons/${lessonId}/progress`, { status: 'completed' });
      setCompletedLessons((prev) => [...prev, lessonId]);
      
      // Refresh enrollment progress
      const enrollRes = await api.get('/courses/my/enrollments');
      const currentEnroll = enrollRes.data.find((e) => e.course_id === courseId);
      if (currentEnroll) setEnrollment(currentEnroll);
    } catch (err) {
      console.error('Mark lesson completed error:', err);
    }
  };

  // Quiz Selection Handlers
  const handleAnswerSelect = (questionId, value) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizDetails.Questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleQuizSubmit = async () => {
    setQuizError('');
    // Validate all answered
    const unanswered = quizDetails.Questions.filter((q) => !selectedAnswers[q.id]);
    if (unanswered.length > 0) {
      setQuizError('Please answer all questions before submitting your mission!');
      return;
    }

    try {
      const formattedAnswers = Object.entries(selectedAnswers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer
      }));

      const res = await api.post(`/courses/quizzes/${quizDetails.id}/submit`, {
        answers: formattedAnswers
      });
      setQuizResult(res.data);
    } catch (err) {
      setQuizError(err.response?.data?.error || 'Submit quiz failed.');
    }
  };

  // Forum Submissions
  const handlePostQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.title || !newQuestion.content) return;
    try {
      await api.post(`/courses/${courseId}/questions`, newQuestion);
      setNewQuestion({ title: '', content: '' });
      fetchForumQuestions();
    } catch (err) {
      console.error('Post question error:', err);
    }
  };

  // Review Submissions
  const handlePostReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${courseId}/reviews`, newReview);
      setNewReview({ rating: 5, comment: '' });
      fetchReviews();
    } catch (err) {
      console.error('Post review error:', err);
    }
  };

  if (!course) return <Typography sx={{ p: 4 }}>Loading adventure...</Typography>;

  return (
    <Container maxWidth="xl" sx={{ py: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Top Controls */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Button variant="outlined" startIcon={<ArrowBackIcon />} component={Link} to="/kid" sx={{ borderRadius: 4 }}>
          Back to Journey
        </Button>
        <Box sx={{ width: 300 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Adventure Completion</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{enrollment?.progress_percent || 0}%</Typography>
          </Stack>
          <LinearProgress variant="determinate" value={enrollment?.progress_percent || 0} color="secondary" sx={{ height: 10, borderRadius: 5 }} />
        </Box>
      </Stack>

      <Grid container spacing={4} sx={{ flexGrow: 1 }}>
        {/* Sidebar Outline */}
        <Grid item xs={12} md={3.5}>
          <Paper sx={{ p: 3, borderRadius: 5, minHeight: '60vh' }}>
            <Typography variant="h5" gutterBottom sx={{ fontFamily: 'Fredoka', color: 'primary.dark', mb: 3 }}>
              Adventure Outline 🗺️
            </Typography>

            {course.Sections?.map((section) => (
              <Box key={section.id} sx={{ mb: 3 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 1.2 }}>
                  {section.title}
                </Typography>
                <List disablePadding>
                  {section.Lessons?.map((lesson) => {
                    const isCompleted = completedLessons.includes(lesson.id);
                    const isActive = activeItem?.type === 'lesson' && activeItem.data.id === lesson.id;
                    return (
                      <ListItem key={lesson.id} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => handleSelectLesson(lesson)}
                          selected={isActive}
                          sx={{ borderRadius: 3, py: 1 }}
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            {isCompleted ? (
                              <CheckCircleIcon color="secondary" />
                            ) : (
                              <PlayCircleOutlineIcon color={isActive ? 'primary' : 'inherit'} />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={lesson.title}
                            primaryTypographyProps={{ variant: 'body2', sx: { fontWeight: isActive ? 600 : 400 } }}
                          />
                        </ListItemButton>
                      </ListItem>
                    );
                  })}

                  {/* Quizzes list in section */}
                  {section.Quizzes?.map((quiz) => {
                    const isActive = activeItem?.type === 'quiz' && activeItem.data.id === quiz.id;
                    return (
                      <ListItem key={quiz.id} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => handleSelectQuiz(quiz)}
                          selected={isActive}
                          sx={{ borderRadius: 3, py: 1, bgcolor: 'rgba(245, 158, 11, 0.05)', '&:hover': { bgcolor: 'rgba(245, 158, 11, 0.1)' } }}
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            <QuizIcon color="warning" />
                          </ListItemIcon>
                          <ListItemText
                            primary={quiz.title}
                            primaryTypographyProps={{ variant: 'body2', sx: { fontWeight: isActive ? 600 : 400, color: 'warning.dark' } }}
                          />
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
                <Divider sx={{ my: 2 }} />
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Content & Interactive Screen */}
        <Grid item xs={12} md={8.5}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={currentTab} onChange={(e, val) => setCurrentTab(val)} color="primary">
              <Tab label="Mission Content 🚀" sx={{ fontFamily: 'Fredoka' }} />
              <Tab label="Q&A Forum 💬" sx={{ fontFamily: 'Fredoka' }} />
              <Tab label="Reviews ⭐" sx={{ fontFamily: 'Fredoka' }} />
            </Tabs>
          </Box>

          {/* TAB 0: Content Player */}
          {currentTab === 0 && (
            <Box>
              {activeItem?.type === 'lesson' && (
                <Paper sx={{ p: 4, borderRadius: 5 }}>
                  <Typography variant="h4" gutterBottom sx={{ fontFamily: 'Fredoka' }}>
                    {activeItem.data.title}
                  </Typography>

                  {/* Media Fallback or Video Player */}
                  {activeItem.data.video_url ? (
                    <Box sx={{ position: 'relative', pt: '56.25%', bgcolor: '#000', borderRadius: 4, overflow: 'hidden', mb: 4 }}>
                      <iframe
                        src={activeItem.data.video_url}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                        frameBorder="0"
                        allowFullScreen
                        title={activeItem.data.title}
                      />
                    </Box>
                  ) : (
                    <Box sx={{ p: 4, bgcolor: 'primary.light', color: 'primary.contrastText', borderRadius: 4, textAlign: 'center', mb: 4 }}>
                      <Typography variant="h5">📺 Interactive Slides & Story</Typography>
                    </Box>
                  )}

                  <Typography variant="body1" sx={{ whiteSpace: 'pre-line', mb: 4, fontFamily: 'Outfit', fontSize: '1.1rem', lineHeight: 1.7 }}>
                    {activeItem.data.content}
                  </Typography>

                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    {!completedLessons.includes(activeItem.data.id) && (
                      <Button
                        variant="contained"
                        color="secondary"
                        size="large"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleMarkLessonCompleted(activeItem.data.id)}
                      >
                        Finish Lesson! 🌟
                      </Button>
                    )}
                  </Stack>
                </Paper>
              )}

              {/* Quiz interactive player */}
              {activeItem?.type === 'quiz' && quizDetails && (
                <Paper sx={{ p: 4, borderRadius: 5 }}>
                  {!quizResult ? (
                    <Box>
                      <Chip label={`Question ${currentQuestionIndex + 1} of ${quizDetails.Questions.length}`} color="warning" sx={{ mb: 3 }} />
                      <Typography variant="h4" gutterBottom sx={{ fontFamily: 'Fredoka', mb: 4 }}>
                        {quizDetails.title}
                      </Typography>

                      {quizError && <Alert severity="warning" sx={{ mb: 3 }}>{quizError}</Alert>}

                      {quizDetails.Questions.length > 0 && (
                        <Box sx={{ minHeight: 200, mb: 4 }}>
                          <Typography variant="h5" sx={{ mb: 3, fontFamily: 'Fredoka' }}>
                            {quizDetails.Questions[currentQuestionIndex].text}
                          </Typography>

                          {quizDetails.Questions[currentQuestionIndex].image_url && (
                            <Box sx={{ mb: 3, maxWidth: '100%', maxHeight: 200, overflow: 'hidden', borderRadius: 4 }}>
                              <img
                                src={quizDetails.Questions[currentQuestionIndex].image_url}
                                alt="Question media"
                                style={{ maxWidth: '100%', height: 'auto' }}
                              />
                            </Box>
                          )}

                          <RadioGroup
                            value={selectedAnswers[quizDetails.Questions[currentQuestionIndex].id] || ''}
                            onChange={(e) => handleAnswerSelect(quizDetails.Questions[currentQuestionIndex].id, e.target.value)}
                          >
                            {quizDetails.Questions[currentQuestionIndex].choices?.map((choice, idx) => (
                              <FormControlLabel
                                key={idx}
                                value={choice}
                                control={<Radio />}
                                label={choice}
                                sx={{
                                  mb: 2,
                                  p: 1.5,
                                  border: '1px solid #ECEFF1',
                                  borderRadius: 3,
                                  width: '100%',
                                  '&:hover': { bgcolor: 'background.default' }
                                }}
                              />
                            ))}
                          </RadioGroup>
                        </Box>
                      )}

                      <Stack direction="row" justifyContent="space-between">
                        <Button
                          disabled={currentQuestionIndex === 0}
                          onClick={handlePrevQuestion}
                          variant="outlined"
                        >
                          Back
                        </Button>

                        {currentQuestionIndex < quizDetails.Questions.length - 1 ? (
                          <Button onClick={handleNextQuestion} variant="contained" color="warning">
                            Next
                          </Button>
                        ) : (
                          <Button onClick={handleQuizSubmit} variant="contained" color="secondary" startIcon={<CelebrationIcon />}>
                            Submit Mission! 🚀
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  ) : (
                    // Quiz Result Screen
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Avatar sx={{ bgcolor: quizResult.passed ? 'secondary.main' : 'error.main', width: 80, height: 80, mx: 'auto', mb: 3 }}>
                        {quizResult.passed ? <CelebrationIcon sx={{ fontSize: 45 }} /> : <StarIcon sx={{ fontSize: 45 }} />}
                      </Avatar>

                      <Typography variant="h3" gutterBottom sx={{ fontFamily: 'Fredoka', color: quizResult.passed ? 'secondary.main' : 'error.main' }}>
                        {quizResult.passed ? 'Passed! 🎉 You did it!' : 'Try Again! 🌟'}
                      </Typography>

                      <Typography variant="h5" sx={{ mb: 2 }}>
                        Your Score: {quizResult.score_earned} / {quizResult.total_score} points ({quizResult.score_percent}%)
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 5, maxWidth: 500, mx: 'auto' }}>
                        Passing score required: {quizDetails.passing_score}%
                      </Typography>

                      {/* Display Question Corrections */}
                      <Box sx={{ textAlign: 'left', mt: 4, mb: 5 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>Correction Details:</Typography>
                        {quizResult.gradedAnswers?.map((item, idx) => (
                          <Paper key={idx} sx={{ p: 3, mb: 2, bgcolor: item.isCorrect ? '#ECFDF5' : '#FEF2F2', border: 'none' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              Q{idx + 1}: {item.questionText}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              Your Answer: <strong style={{ color: item.isCorrect ? '#047857' : '#B91C1C' }}>{item.selectedAnswer}</strong>
                            </Typography>
                            {!item.isCorrect && (
                              <Typography variant="body2" sx={{ color: '#047857' }}>
                                Correct Answer: <strong>{item.correctAnswer}</strong>
                              </Typography>
                            )}
                            {item.explanation && (
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                                Explanation: {item.explanation}
                              </Typography>
                            )}
                          </Paper>
                        ))}
                      </Box>

                      <Button
                        variant="contained"
                        onClick={() => {
                          setQuizResult(null);
                          setSelectedAnswers({});
                          setCurrentQuestionIndex(0);
                        }}
                      >
                        Retry Mission
                      </Button>
                    </Box>
                  )}
                </Paper>
              )}
            </Box>
          )}

          {/* TAB 1: Forum */}
          {currentTab === 1 && (
            <Paper sx={{ p: 4, borderRadius: 5 }}>
              <Typography variant="h5" gutterBottom sx={{ fontFamily: 'Fredoka', mb: 3 }}>Q&A Discussion Board 💬</Typography>

              {/* Ask Question Form */}
              <Box component="form" onSubmit={handlePostQuestion} sx={{ mb: 5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Ask a Question</Typography>
                <TextField
                  placeholder="Summarize your question (e.g. How to use if statement?)"
                  fullWidth
                  required
                  value={newQuestion.title}
                  onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <TextField
                  placeholder="Describe what you are stuck on..."
                  fullWidth
                  multiline
                  rows={3}
                  required
                  value={newQuestion.content}
                  onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <Button type="submit" variant="contained" endIcon={<SendIcon />}>
                  Post Question
                </Button>
              </Box>

              <Divider sx={{ mb: 4 }} />

              {/* Questions List */}
              {forumQuestions.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No questions asked yet. Be the first to ask!</Typography>
              ) : (
                <Stack spacing={3}>
                  {forumQuestions.map((q) => (
                    <Paper key={q.id} sx={{ p: 3, border: '1px solid #ECEFF1' }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>{q.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                        Asked by: {q.Kid?.first_name || 'Student'} | {new Date(q.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>{q.content}</Typography>

                      {/* Display replies */}
                      <Box sx={{ pl: 3, borderLeft: '3px solid #ECEFF1', mt: 2 }}>
                        {q.Answers?.length === 0 ? (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            Waiting for instructor's answer...
                          </Typography>
                        ) : (
                          q.Answers.map((ans) => (
                            <Box key={ans.id} sx={{ mb: 2 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.dark' }}>
                                Instructor ({ans.Formateur?.first_name || 'Teacher'}):
                              </Typography>
                              <Typography variant="body2" sx={{ mt: 0.5 }}>{ans.content}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(ans.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          ))
                        )}
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          )}

          {/* TAB 2: Reviews */}
          {currentTab === 2 && (
            <Paper sx={{ p: 4, borderRadius: 5 }}>
              <Typography variant="h5" gutterBottom sx={{ fontFamily: 'Fredoka', mb: 3 }}>Course Reviews ⭐</Typography>

              {/* Review Submit form */}
              <Box component="form" onSubmit={handlePostReview} sx={{ mb: 5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Leave a Review</Typography>
                <Rating
                  value={newReview.rating}
                  onChange={(e, val) => setNewReview({ ...newReview, rating: val })}
                  sx={{ mb: 2, display: 'block' }}
                />
                <TextField
                  placeholder="Share what you liked about this course..."
                  fullWidth
                  multiline
                  rows={2}
                  required
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <Button type="submit" variant="contained">
                  Submit Review
                </Button>
              </Box>

              <Divider sx={{ mb: 4 }} />

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No reviews posted yet.</Typography>
              ) : (
                <Stack spacing={3}>
                  {reviews.map((rev) => (
                    <Paper key={rev.id} sx={{ p: 3, border: '1px solid #ECEFF1' }}>
                      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
                        <Rating value={rev.rating} readOnly size="small" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {rev.Kid?.first_name || 'Student'}
                        </Typography>
                      </Stack>
                      <Typography variant="body1">{rev.comment}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default CoursePlayer;
