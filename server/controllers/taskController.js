const Joi = require('joi');
const Task = require('../models/Task');
const User = require('../models/User');

/**
 * GET /api/tasks
 */
exports.getTasks = async (req, res, next) => {
  try {
    const user = req.user;
    let filter = {};

    if (user.role === 'student') {
      filter.userId = user._id;
    } else if (user.role === 'teacher') {
      // tasks created by teacher OR tasks belonging to students assigned to teacher OR tasks where teacherId is this teacher
      const students = await User.find({ teacherId: user._id }).select('_id');
      const studentIds = students.map(s => s._id);
      filter = {
        $or: [
          { userId: user._id },          // teacher's own tasks
          { teacherId: user._id },       // tasks directed to this teacher
          { userId: { $in: studentIds } } // tasks of assigned students
        ]
      };
    }

    const tasks = await Task.find(filter)
      .populate('teacherId', 'name email')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/tasks
 */
exports.createTask = async (req, res, next) => {
  try {
    const schema = Joi.object({
      userId: Joi.string().required(),
      teacherId: Joi.string().allow('', null).optional(),
      title: Joi.string().required(),
      description: Joi.string().allow('', null),
      dueDate: Joi.date().iso().allow(null),
      progress: Joi.string().valid('not-started','in-progress','completed').default('not-started')
    });

    const { error, value } = schema.validate(req.body);
    if (error) return next({ status: 400, message: error.message });

    const { userId, teacherId, title, description, dueDate, progress } = value;
    const actor = req.user;

    // Student can only create for self
    if (actor.role === 'student' && userId !== String(actor._id)) {
      return next({ status: 403, message: 'Students can only create their own tasks' });
    }

    // Teacher can create for self or assigned students
    if (actor.role === 'teacher' && userId !== String(actor._id)) {
      const assigned = await User.findOne({ _id: userId, teacherId: actor._id });
      if (!assigned) return next({ status: 403, message: 'Teacher can only create tasks for assigned students' });
    }

    const task = await Task.create({
      userId,
      createdBy: actor._id,
      teacherId: teacherId || null,
      title,
      description,
      dueDate,
      progress
    });

    const populatedTask = await Task.findById(task._id).populate('teacherId', 'name email');
    res.status(201).json({ success: true, task: populatedTask });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/tasks/:id
 */
exports.updateTask = async (req, res, next) => {
  try {
    const schema = Joi.object({
      title: Joi.string().optional(),
      description: Joi.string().allow('', null).optional(),
      progress: Joi.string().valid('not-started','in-progress','completed').optional(),
      dueDate: Joi.date().iso().allow(null).optional(),
      teacherId: Joi.string().allow('', null).optional()
    });
    const { error, value } = schema.validate(req.body);
    if (error) return next({ status: 400, message: error.message });

    const task = await Task.findById(req.params.id);
    if (!task) return next({ status: 404, message: 'Task not found' });

    // only owner (userId) can update
    if (String(task.userId) !== String(req.user._id)) {
      return next({ status: 403, message: 'Only the owner can update this task' });
    }

    if (value.teacherId === '') {
      value.teacherId = null;
    }

    Object.assign(task, value);
    await task.save();
    const updated = await Task.findById(task._id).populate('teacherId', 'name email');
    res.json({ success: true, task: updated });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/tasks/:id
 */
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next({ status: 404, message: 'Task not found' });

    if (String(task.userId) !== String(req.user._id)) {
      return next({ status: 403, message: 'Only the owner can delete this task' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};