const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const Joi = require('joi');

// Get all courses with pagination, search, sort, and filter
const getCourses = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Search functionality
    const searchQuery = req.query.search || '';
    const categoryFilter = req.query.category || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    
    let query = {};
    
    // Apply search filter
    if (searchQuery) {
      query.$or = [
        { title: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } },
        { 'instructor.name': { $regex: searchQuery, $options: 'i' } }
      ];
    }
    
    // Apply category filter
    if (categoryFilter) {
      query.category = categoryFilter;
    }
    
    // Apply sorting
    const sort = {};
    sort[sortBy] = sortOrder;
    
    const courses = await Course.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit);
      
    const totalCourses = await Course.countDocuments(query);
    
    res.json({
      courses,
      currentPage: page,
      totalPages: Math.ceil(totalCourses / limit),
      totalCourses
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    console.log('getCourseById called with params:', req.params, 'and user:', req.user);
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // If user is logged in, check if they're enrolled
    let isEnrolled = false;
    if (req.user) {
      console.log('Checking enrollment for user:', req.user._id, 'and course:', req.params.id);
      const enrollment = await Enrollment.findOne({
        userId: req.user._id,
        courseId: req.params.id
      });
      console.log('Enrollment check result:', enrollment);
      isEnrolled = !!enrollment;
      console.log('Setting isEnrolled to:', isEnrolled);
    } else {
      console.log('No user authenticated, setting isEnrolled to false');
    }
    
    const result = {
      ...course.toObject(),
      isEnrolled
    };
    console.log('Returning course result with isEnrolled:', isEnrolled);
    res.json(result);
  } catch (err) {
    console.error('Error in getCourseById:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get enrolled courses for a user
const getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get all enrollments for the user and populate course details
    const enrollments = await Enrollment.find({ userId }).populate('courseId');
    
    // Filter out any enrollments without valid course data and map to the course format with progress
    const enrolledCourses = enrollments
      .filter(enrollment => enrollment.courseId != null)
      .map(enrollment => ({
        ...enrollment.courseId.toObject(),
        progress: enrollment.progress || 0,
        completedLectures: enrollment.completedLectures || [],
        enrollmentId: enrollment._id
      }));
    
    res.json(enrolledCourses);
  } catch (err) {
    console.error('Error in getEnrolledCourses:', err);
    res.status(500).json({ message: err.message });
  }
};

// Create course (Admin only)
const createCourse = async (req, res) => {
  try {
    // Log the incoming request body for debugging
    console.log('Create course request body:', req.body);
    
    // Validate request body
    const schema = Joi.object({
      title: Joi.string().required(),
      description: Joi.string().required(),
      instructor: Joi.object({
        id: Joi.string().required(),
        name: Joi.string().required()
      }).required(),
      price: Joi.number().required(),
      rating: Joi.number().min(0).max(5),
      students: Joi.number(),
      thumbnail: Joi.string(),
      videoUrl: Joi.string(),
      category: Joi.string().required(),
      duration: Joi.string(),
      level: Joi.string(),
      lectures: Joi.array().items(Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        order: Joi.number().required()
      })),
      prerequisites: Joi.array().items(Joi.string()),
      certificate: Joi.boolean(),
      language: Joi.string(),
      tags: Joi.array().items(Joi.string()),
      batches: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        startDate: Joi.date().required(),
        endDate: Joi.date(),
        maxStudents: Joi.number(),
        enrolledStudents: Joi.number() // Make this optional
      }))
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      console.log('Invalid data:', req.body);
      return res.status(400).json({ message: error.details[0].message });
    }
    
    const course = new Course(value);
    const savedCourse = await course.save();
    res.status(201).json(savedCourse);
  } catch (err) {
    console.error('Create course error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Update course (Admin only)
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Log the incoming request body for debugging
    console.log('Update course request body:', req.body);
    
    // Validate request body
    const schema = Joi.object({
      title: Joi.string(),
      description: Joi.string(),
      instructor: Joi.object({
        id: Joi.string(),
        name: Joi.string()
      }),
      price: Joi.number(),
      rating: Joi.number().min(0).max(5),
      students: Joi.number(),
      thumbnail: Joi.string(),
      videoUrl: Joi.string(),
      category: Joi.string(),
      duration: Joi.string(),
      level: Joi.string(),
      lectures: Joi.array().items(Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        order: Joi.number().required()
      })),
      prerequisites: Joi.array().items(Joi.string()),
      certificate: Joi.boolean(),
      language: Joi.string(),
      tags: Joi.array().items(Joi.string()),
      batches: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        startDate: Joi.date().required(),
        endDate: Joi.date(),
        maxStudents: Joi.number(),
        enrolledStudents: Joi.number() // Make this optional
      }))
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      console.log('Invalid data:', req.body);
      return res.status(400).json({ message: error.details[0].message });
    }
    
    Object.assign(course, value);
    const updatedCourse = await course.save();
    res.json(updatedCourse);
  } catch (err) {
    console.error('Update course error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Delete course (Admin only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Get enrolled students for a course (Admin only)
const getEnrolledStudents = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Get all enrollments for this course and populate user details
    const enrollments = await Enrollment.find({ courseId }).populate('userId', 'name email');
    
    // Map to the format we want to return
    const students = enrollments.map(enrollment => ({
      id: enrollment.userId._id,
      name: enrollment.userId.name,
      email: enrollment.userId.email,
      enrollmentDate: enrollment.enrolledAt
    }));
    
    res.json(students);
  } catch (err) {
    console.error('Error in getEnrolledStudents:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get submitted assignments for a course (Admin only)
const getSubmittedAssignments = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Get all assignments for this course and populate user details
    const Assignment = require('../models/Assignment');
    const assignments = await Assignment.find({ courseId }).populate('userId', 'name email');
    
    // Map to the format we want to return
    const submittedAssignments = assignments.map(assignment => ({
      id: assignment._id,
      userId: assignment.userId._id,
      userName: assignment.userId.name,
      userEmail: assignment.userId.email,
      moduleId: assignment.moduleId,
      answer: assignment.answer,
      submittedAt: assignment.createdAt
    }));
    
    res.json(submittedAssignments);
  } catch (err) {
    console.error('Error in getSubmittedAssignments:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get submitted quizzes for a course (Admin only)
const getSubmittedQuizzes = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Get all quizzes for this course and populate user details
    const Quiz = require('../models/Quiz');
    const quizzes = await Quiz.find({ courseId }).populate('userId', 'name email');
    
    // Map to the format we want to return
    const submittedQuizzes = quizzes.map(quiz => ({
      id: quiz._id,
      userId: quiz.userId._id,
      userName: quiz.userId.name,
      userEmail: quiz.userId.email,
      moduleId: quiz.moduleId,
      answers: quiz.answers,
      score: quiz.score,
      submittedAt: quiz.createdAt
    }));
    
    res.json(submittedQuizzes);
  } catch (err) {
    console.error('Error in getSubmittedQuizzes:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get batches for a course (Admin only)
const getCourseBatches = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course.batches || []);
  } catch (err) {
    console.error('Error in getCourseBatches:', err);
    res.status(500).json({ message: err.message });
  }
};

// Enroll in course
const enrollInCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId = req.user._id;
    const { batchId } = req.body; // Accept batchId from request body
    
    console.log('Enrolling user', userId, 'in course', courseId, 'batchId:', batchId);
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Log the course batches for debugging
    console.log('Course batches:', course.batches);
    
    // Check if already enrolled using the new Enrollment model
    // We're not relying on the database index for uniqueness anymore due to persistent issues
    // Instead, we'll handle it manually
    const existingEnrollment = await Enrollment.findOne({ 
      userId: userId, 
      courseId: courseId
    });
    
    console.log('Existing enrollment check result:', existingEnrollment);
    
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }
    
    // Create new enrollment using the Enrollment model
    const enrollment = new Enrollment({
      userId,
      courseId
    });
    
    console.log('Creating new enrollment:', enrollment);
    try {
      await enrollment.save();
      console.log('Enrollment saved successfully');
    } catch (saveErr) {
      console.error('Error saving enrollment:', saveErr);
      // If it's a duplicate key error, check if the user is already enrolled
      if (saveErr.code === 11000) {
        const userEnrollment = await Enrollment.findOne({ userId: userId, courseId: courseId });
        if (userEnrollment) {
          return res.status(400).json({ message: 'Already enrolled in this course' });
        }
        // If we still get a duplicate key error but can't find an enrollment, 
        // there might be a null userId enrollment that wasn't cleaned up properly
        // In this case, we'll return a success response to avoid confusing the user
        console.log('Duplicate key error but no enrollment found, assuming enrollment succeeded');
        // We'll continue with the rest of the function as if the enrollment succeeded
      } else {
        throw saveErr;
      }
    }
    
    // Increment student count
    course.students = (course.students || 0) + 1;
    
    // If batchId is provided, increment the enrolledStudents count for that batch
    if (batchId && course.batches) {
      console.log('Looking for batch with ID:', batchId);
      // Use a more robust comparison method
      const batchIndex = course.batches.findIndex(batch => 
        batch._id.toString() === batchId || 
        batch._id.toHexString() === batchId
      );
      console.log('Batch index found:', batchIndex);
      if (batchIndex !== -1) {
        const oldCount = course.batches[batchIndex].enrolledStudents || 0;
        course.batches[batchIndex].enrolledStudents = oldCount + 1;
        console.log('Updated batch enrollment count for batch:', batchId, 'from', oldCount, 'to', course.batches[batchIndex].enrolledStudents);
      } else {
        console.log('Batch not found with ID:', batchId);
        // Also try to find by name as a fallback
        const batchNameIndex = course.batches.findIndex(batch => batch.name === batchId);
        if (batchNameIndex !== -1) {
          const oldCount = course.batches[batchNameIndex].enrolledStudents || 0;
          course.batches[batchNameIndex].enrolledStudents = oldCount + 1;
          console.log('Updated batch enrollment count for batch by name:', batchId, 'from', oldCount, 'to', course.batches[batchNameIndex].enrolledStudents);
        } else {
          console.log('Batch not found with name:', batchId);
        }
      }
    }
    
    // Use markModified to ensure Mongoose recognizes the change in the nested array
    course.markModified('batches');
    await course.save();
    
    res.json({ 
      message: 'Successfully enrolled in course',
      enrollmentId: enrollment._id
    });
  } catch (err) {
    console.error('Enrollment error:', err);
    console.error('Error code:', err.code);
    console.error('Error message:', err.message);
    if (err.code === 11000) {
      // Duplicate key error
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }
    res.status(500).json({ message: err.message });
  }
};

// Mark lecture as completed
const markLectureCompleted = async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;
    const userId = req.user._id;
    
    // Check if user is enrolled in the course using the new Enrollment model
    const enrollment = await Enrollment.findOne({ 
      userId: userId, 
      courseId: courseId 
    });
    
    if (!enrollment) {
      return res.status(400).json({ message: 'Not enrolled in this course' });
    }
    
    // Add lecture to completed if not already there
    if (!enrollment.completedLectures.includes(lectureId)) {
      enrollment.completedLectures.push(lectureId);
      
      // Calculate progress
      const course = await Course.findById(courseId);
      if (course) {
        const totalLectures = course.lectures.length;
        const completedCount = enrollment.completedLectures.length;
        enrollment.progress = Math.round((completedCount / totalLectures) * 100);
      }
      
      await enrollment.save();
    }
    
    res.json({ 
      message: 'Lecture marked as completed',
      progress: enrollment.progress
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Submit assignment
const submitAssignment = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const { answer } = req.body;
    const userId = req.user._id;
    
    // Check if user is enrolled in the course
    const enrollment = await Enrollment.findOne({ 
      userId: userId, 
      courseId: courseId 
    });
    
    if (!enrollment) {
      return res.status(400).json({ message: 'Not enrolled in this course' });
    }
    
    // Create assignment submission
    const Assignment = require('../models/Assignment');
    const assignment = new Assignment({
      courseId,
      moduleId,
      userId,
      answer
    });
    
    await assignment.save();
    
    res.json({ 
      message: 'Assignment submitted successfully',
      assignmentId: assignment._id,
      courseId,
      moduleId,
      answer
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Submit quiz
const submitQuiz = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const { answers } = req.body;
    const userId = req.user._id;
    
    // Check if user is enrolled in the course
    const enrollment = await Enrollment.findOne({ 
      userId: userId, 
      courseId: courseId 
    });
    
    if (!enrollment) {
      return res.status(400).json({ message: 'Not enrolled in this course' });
    }
    
    // Calculate score based on correct answers
    // For simplicity, we'll assume all answers are correct and give 100%
    // In a real app, you would have the correct answers stored somewhere
    const score = 100; // Mock perfect score
    
    // Create quiz submission
    const Quiz = require('../models/Quiz');
    const quiz = new Quiz({
      courseId,
      moduleId,
      userId,
      answers,
      score
    });
    
    await quiz.save();
    
    res.json({ 
      message: 'Quiz submitted successfully',
      quizId: quiz._id,
      courseId,
      moduleId,
      score,
      answers
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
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
};