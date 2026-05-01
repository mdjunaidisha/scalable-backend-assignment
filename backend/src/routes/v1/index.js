const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/tasks', require('./tasks'));
router.use('/admin', require('./admin'));

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API v1 is healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
