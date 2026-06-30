const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configure Cloudinary if keys are provided
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log('Cloudinary storage service configured.');
} else {
  console.log('Cloudinary credentials not found in env. Falling back to local disk storage.');
}

// Multer storage configuration
// We will store uploaded files temporarily in '/app/uploads' directory
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit (for videos)
  }
});

// Helper function to upload file to Cloudinary OR fallback to local path URL
const uploadFile = async (file, resourceType = 'auto') => {
  if (!file) return null;

  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        resource_type: resourceType,
        folder: 'kids_lms'
      });
      // Clean up temporary local file
      fs.unlinkSync(file.path);
      return {
        url: result.secure_url,
        public_id: result.public_id
      };
    } catch (error) {
      console.error('Cloudinary upload failed, using local storage instead:', error);
    }
  }

  // Fallback: return local server URL
  // In development, server is at http://localhost:5001/uploads/filename
  const fileName = path.basename(file.path);
  const localUrl = `/uploads/${fileName}`;
  return {
    url: localUrl,
    public_id: fileName
  };
};

module.exports = {
  upload,
  uploadFile
};
