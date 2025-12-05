const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coursemaster')
.then(() => {
  console.log('Connected to MongoDB for seeding');
  seedDatabase();
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
});

const seedDatabase = async () => {
  try {
    // Clear existing data
    await Course.deleteMany({});
    await User.deleteMany({});
    
    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });
    
    await adminUser.save();
    console.log('Admin user created');
    
    // Create sample courses with thumbnail images
    const courses = [
      {
        _id: "64f8a2b3c5d9e7a1b2c3d4e5",
        title: "Complete Web Development Bootcamp",
        description: "Learn HTML, CSS, JavaScript, React, Node.js and more...",
        instructor: {
          id: adminUser._id,
          name: "John Doe"
        },
        price: 299,
        rating: 4.8,
        students: 1250,
        thumbnail: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Web Development",
        duration: "40 hours",
        level: "Beginner",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering HTML, CSS, JavaScript, React, and Node.js",
            order: 1
          }
        ],
        prerequisites: ["Basic computer skills"],
        certificate: true,
        language: "English",
        lastUpdated: new Date("2023-09-15"),
        tags: ["HTML", "CSS", "JavaScript", "React", "Node.js"]
      },
      {
        title: "Data Science with Python",
        description: "Master data analysis, visualization, and machine learning with Python",
        instructor: {
          id: adminUser._id,
          name: "Jane Smith"
        },
        price: 349,
        rating: 4.9,
        students: 980,
        thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Data Science",
        duration: "35 hours",
        level: "Intermediate",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering Python basics, data manipulation with Pandas, and data visualization with Matplotlib",
            order: 1
          }
        ],
        prerequisites: ["Basic programming knowledge"],
        certificate: true,
        language: "English",
        tags: ["Python", "Pandas", "Matplotlib", "Machine Learning"]
      },
      {
        title: "Mobile App Development with Flutter",
        description: "Build cross-platform mobile apps with Flutter and Dart",
        instructor: {
          id: adminUser._id,
          name: "Mike Johnson"
        },
        price: 279,
        rating: 4.7,
        students: 750,
        thumbnail: "https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Mobile Development",
        duration: "30 hours",
        level: "Beginner",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering Flutter framework basics, widgets and layouts, and state management",
            order: 1
          }
        ],
        prerequisites: ["Basic programming knowledge"],
        certificate: true,
        language: "English",
        tags: ["Flutter", "Dart", "Mobile Apps", "Cross-platform"]
      },
      {
        title: "UI/UX Design Masterclass",
        description: "Learn design principles, wireframing, prototyping, and user research",
        instructor: {
          id: adminUser._id,
          name: "Sarah Williams"
        },
        price: 249,
        rating: 4.9,
        students: 1100,
        thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Design",
        duration: "25 hours",
        level: "Beginner",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering design principles, user research, wireframing, prototyping, and usability testing",
            order: 1
          }
        ],
        prerequisites: ["Basic computer skills"],
        certificate: true,
        language: "English",
        tags: ["UI Design", "UX Design", "Figma", "Prototyping"]
      },
      {
        title: "Cloud Computing with AWS",
        description: "Master Amazon Web Services and deploy scalable cloud applications",
        instructor: {
          id: adminUser._id,
          name: "Robert Chen"
        },
        price: 399,
        rating: 4.8,
        students: 850,
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Cloud Computing",
        duration: "45 hours",
        level: "Intermediate",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering AWS core services, EC2, S3, Lambda, DynamoDB, and cloud architecture",
            order: 1
          }
        ],
        prerequisites: ["Basic networking knowledge"],
        certificate: true,
        language: "English",
        tags: ["AWS", "Cloud Computing", "DevOps", "Scalability"]
      },
      {
        title: "Cybersecurity Fundamentals",
        description: "Learn essential cybersecurity concepts, threat detection, and protection strategies",
        instructor: {
          id: adminUser._id,
          name: "David Wilson"
        },
        price: 289,
        rating: 4.7,
        students: 920,
        thumbnail: "https://images.unsplash.com/photo-1563013544185-94692d4d7fc3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Cybersecurity",
        duration: "32 hours",
        level: "Beginner",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering security principles, encryption, firewalls, intrusion detection, and incident response",
            order: 1
          }
        ],
        prerequisites: ["Basic computer skills"],
        certificate: true,
        language: "English",
        tags: ["Security", "Encryption", "Network Security", "Risk Management"]
      },
      {
        title: "Digital Marketing Strategy",
        description: "Master SEO, social media marketing, content marketing, and analytics",
        instructor: {
          id: adminUser._id,
          name: "Emily Parker"
        },
        price: 199,
        rating: 4.6,
        students: 1300,
        thumbnail: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Marketing",
        duration: "28 hours",
        level: "Beginner",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering SEO, social media marketing, content strategy, email marketing, and Google Analytics",
            order: 1
          }
        ],
        prerequisites: ["Basic computer skills"],
        certificate: true,
        language: "English",
        tags: ["SEO", "Social Media", "Content Marketing", "Analytics"]
      },
      {
        title: "Blockchain and Cryptocurrency",
        description: "Understand blockchain technology, smart contracts, and cryptocurrency trading",
        instructor: {
          id: adminUser._id,
          name: "Michael Brown"
        },
        price: 329,
        rating: 4.8,
        students: 780,
        thumbnail: "https://images.unsplash.com/photo-1620336655052-b57986f5a26a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Blockchain",
        duration: "36 hours",
        level: "Intermediate",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering blockchain fundamentals, Ethereum, smart contracts, DeFi, and NFTs",
            order: 1
          }
        ],
        prerequisites: ["Basic programming knowledge"],
        certificate: true,
        language: "English",
        tags: ["Blockchain", "Cryptocurrency", "Ethereum", "Smart Contracts"]
      },
      {
        title: "Machine Learning with TensorFlow",
        description: "Build and deploy machine learning models using TensorFlow and Keras",
        instructor: {
          id: adminUser._id,
          name: "Dr. Lisa Zhang"
        },
        price: 429,
        rating: 4.9,
        students: 650,
        thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        category: "Data Science",
        duration: "50 hours",
        level: "Advanced",
        lectures: [
          {
            title: "Full Lecture",
            description: "Complete course content covering neural networks, deep learning, computer vision, and natural language processing",
            order: 1
          }
        ],
        prerequisites: ["Python programming", "Mathematics"],
        certificate: true,
        language: "English",
        tags: ["Machine Learning", "TensorFlow", "Deep Learning", "AI"]
      }
    ];
    
    // Insert courses
    await Course.insertMany(courses);
    console.log('Sample courses created');
    
    console.log('Database seeding completed!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
};