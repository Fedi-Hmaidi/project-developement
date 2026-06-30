const { User } = require('../models');
const { hashPassword, comparePassword, generateAccessToken, generateRefreshToken } = require('../utils/auth');

// Register a new Formateur or Parent
const register = async (req, res) => {
  try {
    const { first_name, last_name, username, email, password, role } = req.body;

    // Restrict registration role to parent and formateur
    if (role !== 'parent' && role !== 'formateur') {
      return res.status(400).json({ error: 'Invalid registration role. Only parent and formateur roles are allowed.' });
    }

    // Check if email or username already exists
    const existingUser = await User.findOne({
      where: {
        [User.sequelize.Sequelize.Op.or]: [{ email }, { username }]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'Email is already in use.' });
      }
      if (existingUser.username === username) {
        return res.status(400).json({ error: 'Username is already in use.' });
      }
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await User.create({
      first_name,
      last_name,
      username,
      email,
      password: hashedPassword,
      role,
      is_active: true
    });

    // Don't return password in response
    const userResponse = newUser.toJSON();
    delete userResponse.password;

    return res.status(201).json({
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact the administrator.' });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    user.refresh_token = refreshToken;
    await user.save();

    // Set refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    const userResponse = user.toJSON();
    delete userResponse.password;
    delete userResponse.refresh_token;

    return res.json({
      message: 'Login successful',
      accessToken,
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Refresh token
const refresh = async (req, res) => {
  try {
    // Get refresh token from cookie or body
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token missing' });
    }

    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'kidslmsrefreshsecretkey987!');
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired refresh token' });
    }

    const user = await User.findOne({ where: { id: decoded.id, refresh_token: refreshToken } });
    if (!user) {
      return res.status(403).json({ error: 'Invalid refresh token session' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'User is suspended' });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Update refresh token in DB & Cookie (token rotation)
    user.refresh_token = newRefreshToken;
    await user.save();

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      accessToken: newAccessToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (refreshToken) {
      const user = await User.findOne({ where: { refresh_token: refreshToken } });
      if (user) {
        user.refresh_token = null;
        await user.save();
      }
    }

    res.clearCookie('refreshToken');
    return res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout
};
