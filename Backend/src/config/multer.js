const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists - ABSOLUTE PATH
const uploadDir = path.join(__dirname, '../../uploads/');

// Create uploads folder if not exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Uploads folder created at:', uploadDir);
}

console.log('📁 Uploads folder path:', uploadDir);

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = `resume-${req.user.id}-${uniqueSuffix}${ext}`;
    console.log('📄 Saving file as:', filename);
    cb(null, filename);
  }
});

// File filter - TEMPORARY: Allow all files for testing
const fileFilter = (req, file, cb) => {
  console.log('📎 File received:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  });
  cb(null, true); // Allow all files
};

// Multer upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

module.exports = upload;