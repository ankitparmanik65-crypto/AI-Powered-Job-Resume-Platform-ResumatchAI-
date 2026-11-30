const express = require('express');
const { protect } = require('../middleware/auth');
const { getUpdates } = require('../controllers/updatesController');

const router = express.Router();

router.get('/', protect, getUpdates);

module.exports = router;