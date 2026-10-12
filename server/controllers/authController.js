const Joi = require('joi');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res, next) => {
  try {
    const schema = Joi.object({
      name: Joi.string().trim().min(1).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      role: Joi.string().valid('student','teacher').required(),
      teacherId: Joi.when('role', { is: 'student', then: Joi.string().required(), otherwise: Joi.any().allow(null) })
    });

    const { error, value } = schema.validate(req.body);
    if (error) return next({ status: 400, message: error.message });

    const { name, email, password, role, teacherId } = value;

    if (role === 'student' && !teacherId) {
      return next({ status: 400, message: 'Student must provide teacherId' });
    }

    const existing = await User.findOne({ email });
    if (existing) return next({ status: 400, message: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      teacherId: role === 'teacher' ? null : teacherId
    });

    res.status(201).json({ success: true, message: 'Signup successful', userId: user._id });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) return next({ status: 400, message: error.message });

    const { email, password } = value;

    const user = await User.findOne({ email }).populate('teacherId', 'name email');
    if (!user) return next({ status: 400, message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return next({ status: 400, message: 'Invalid credentials' });

    // include _id to be consistent with authMiddleware
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

    res.json({
      success: true,
      token,
      role: user.role,
      userId: user._id,
      name: user.name || user.email.split('@')[0],
      email: user.email,
      teacherId: user.teacherId ? user.teacherId._id : null,
      teacherName: user.teacherId ? (user.teacherId.name || user.teacherId.email) : null
    });
  } catch (err) {
    next(err);
  }
};

exports.getTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('_id name email');
    res.json({ success: true, teachers });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-passwordHash')
      .populate('teacherId', 'name email');
    if (!user) return next({ status: 404, message: 'User not found' });

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name || user.email.split('@')[0],
        email: user.email,
        role: user.role,
        teacherId: user.teacherId ? user.teacherId._id : null,
        teacherName: user.teacherId ? (user.teacherId.name || user.teacherId.email) : null
      }
    });
  } catch (err) {
    next(err);
  }
};