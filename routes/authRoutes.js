const express = require('express');
const router = express.Router();
const { registerStudent, loginUser, loginAdmin } = require('../controllers/authController');

router.post('/register', registerStudent);
router.post('/login', loginUser);
router.post('/admin/login', loginAdmin);

module.exports = router;