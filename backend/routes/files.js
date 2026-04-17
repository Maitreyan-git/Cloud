const express = require('express');
const router = express.Router();
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');
const FileMetadata = require('../models/FileMetadata');

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
});

// @route POST /api/files/upload
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const fileKey = `${req.user.id}/${uuidv4()}-${req.file.originalname}`;
    const params = {
      Bucket: process.env.S3_BUCKET_NAME || 'cloud-app-files',
      Key: fileKey,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
      ACL: 'private',
    };

    // Upload to S3
    const s3Result = await s3.upload(params).promise();

    // Save file metadata to database
    const fileMetadata = await FileMetadata.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      s3Key: fileKey,
      s3Url: s3Result.Location,
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        id: fileMetadata.id,
        fileName: fileMetadata.fileName,
        fileSize: fileMetadata.fileSize,
        s3Url: fileMetadata.s3Url,
        uploadedAt: fileMetadata.uploadedAt,
      },
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'File upload failed: ' + err.message });
  }
});

// @route GET /api/files
// Get all files for authenticated user
router.get('/', protect, async (req, res) => {
  try {
    const files = await FileMetadata.findAll({
      where: { userId: req.user.id },
      order: [['uploadedAt', 'DESC']],
      attributes: ['id', 'fileName', 'fileSize', 's3Url', 'uploadedAt', 'mimeType'],
    });

    res.json({
      success: true,
      count: files.length,
      files,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/files/:id
// Get file details
router.get('/:id', protect, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json({ success: true, file });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route DELETE /api/files/:id
// Delete file from S3 and database
router.delete('/:id', protect, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Delete from S3
    const deleteParams = {
      Bucket: process.env.S3_BUCKET_NAME || 'cloud-app-files',
      Key: file.s3Key,
    };

    await s3.deleteObject(deleteParams).promise();

    // Delete from database
    await file.destroy();

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/files/download/:id
// Generate presigned URL for file download
router.get('/download/:id', protect, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Generate presigned URL (valid for 1 hour)
    const downloadUrl = s3.getSignedUrl('getObject', {
      Bucket: process.env.S3_BUCKET_NAME || 'cloud-app-files',
      Key: file.s3Key,
      Expires: 3600,
    });

    res.json({
      success: true,
      downloadUrl,
      fileName: file.fileName,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
