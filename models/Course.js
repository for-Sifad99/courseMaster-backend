const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  order: {
    type: Number,
    required: true
  }
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  instructor: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true
    }
  },
  price: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    default: 0
  },
  students: {
    type: Number,
    default: 0
  },
  thumbnail: {
    type: String
  },
  videoUrl: {
    type: String
  },
  category: {
    type: String,
    required: true
  },
  duration: {
    type: String
  },
  level: {
    type: String
  },
  lectures: [lectureSchema],
  prerequisites: [{
    type: String
  }],
  certificate: {
    type: Boolean,
    default: false
  },
  language: {
    type: String
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  tags: [{
    type: String
  }],
  batches: [{
    name: {
      type: String,
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date
    },
    maxStudents: {
      type: Number
    },
    enrolledStudents: {
      type: Number,
      default: 0
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);