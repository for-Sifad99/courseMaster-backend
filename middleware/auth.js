const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    console.log('Auth middleware called, checking token...');
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      console.log('No token found in request');
      return res.status(401).json({ message: 'No authentication token, access denied' });
    }
    
    console.log('Token found, verifying...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      console.log('User not found for token');
      return res.status(401).json({ message: 'Token invalid, access denied' });
    }
    
    console.log('User authenticated:', user._id);
    req.user = user;
    next();
  } catch (err) {
    console.log('Auth error:', err.message);
    res.status(401).json({ message: 'Token invalid, access denied' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No authentication token, access denied' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ message: 'Admin access required' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalid, access denied' });
  }
};

module.exports = { auth, adminAuth };