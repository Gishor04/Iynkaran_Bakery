const express = require('express');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Username and password are required.' });
    }

    const user = await User.findOne({ username: String(username).trim().toLowerCase() });
    if (!user || !user.isActive || !user.verifyPassword(password)) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid username or password.' });
    }

    const token = signToken({
      id: user._id.toString(),
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;
