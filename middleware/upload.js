const multer = require('multer');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/uploads');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Extract extension safely
    const ext = file.originalname.split('.').pop();
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

const createUploadMiddleware = (field, maxCount) => {
  const uploadMiddleware = upload.array(field, maxCount);
  return (req, res, next) => {
    uploadMiddleware(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          req.flash('error', 'File too large. Maximum size is 5MB.');
          return res.redirect('back');
        }
        req.flash('error', err.message);
        return res.redirect('back');
      } else if (err) {
        // Expose the actual error (e.g., Cloudinary API rejection) instead of a generic message
        console.error('[Upload Error]', err);
        req.flash('error', err.message || 'An error occurred during file upload.');
        return res.redirect('back');
      }
      next();
    });
  };
};

module.exports = { upload, createUploadMiddleware };
