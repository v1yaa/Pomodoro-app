const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const File = require('../models/File');
const { authMiddleware } = require('../auth');

const router = express.Router();
const storagePath = path.join(__dirname); // Files are stored in backend/storage/

// Ensure storage directory exists
if (!fs.existsSync(storagePath)) {
  fs.mkdirSync(storagePath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, storagePath);
  },
  filename: function (req, file, cb) {
    // Unique filename: timestamp-originalname
    const unique = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
    cb(null, unique);
  }
});

const upload = multer({ storage });

// Upload file
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const file = new File({
    filename: req.file.filename,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    uploader: req.userId
  });
  await file.save();
  res.status(201).json({ message: 'File uploaded', file });
});

// List files for user
router.get('/myfiles', authMiddleware, async (req, res) => {
  const files = await File.find({ uploader: req.userId }).sort({ uploadedAt: -1 });
  res.json(files);
});

// Download a file
router.get('/download/:id', authMiddleware, async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).json({ error: 'File not found' });
  if (!file.uploader.equals(req.userId)) return res.status(403).json({ error: 'Forbidden' });
  const filePath = path.join(storagePath, file.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on server' });
  res.download(filePath, file.originalname);
});

// Delete a file
router.delete('/delete/:id', authMiddleware, async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).json({ error: 'File not found' });
  if (!file.uploader.equals(req.userId)) return res.status(403).json({ error: 'Forbidden' });

  await File.deleteOne({ _id: file._id });
  const filePath = path.join(storagePath, file.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  res.json({ message: 'File deleted' });
});

module.exports = router;