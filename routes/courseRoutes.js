const express = require('express');
const router = express.Router();
const { 
  getCourses,
  getCourseById,
  getEnrolledCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrolledStudents,
  getSubmittedAssignments,
  getSubmittedQuizzes,
  getCourseBatches,
  enrollInCourse,
  markLectureCompleted,
  submitAssignment,
  submitQuiz
} = require('../controllers/courseController');
const { auth, adminAuth } = require('../middleware/auth');

// Public routes
router.get('/', getCourses);
// Course detail route - can be accessed by anyone, but will show enrollment status if user is logged in
router.get('/:id', getCourseById);

// Student routes (protected)
router.get('/me/enrolled', auth, getEnrolledCourses);
router.post('/:id/enroll', auth, enrollInCourse);
router.put('/:courseId/lectures/:lectureId/complete', auth, markLectureCompleted);
router.post('/:courseId/modules/:moduleId/assignment', auth, submitAssignment);
router.post('/:courseId/modules/:moduleId/quiz', auth, submitQuiz);

// Admin routes (protected)
router.post('/', adminAuth, createCourse);
router.put('/:id', adminAuth, updateCourse);
router.delete('/:id', adminAuth, deleteCourse);
router.get('/:id/students', adminAuth, getEnrolledStudents);
router.get('/:id/assignments', adminAuth, getSubmittedAssignments);
router.get('/:id/quizzes', adminAuth, getSubmittedQuizzes);
router.get('/:id/batches', adminAuth, getCourseBatches);

module.exports = router;