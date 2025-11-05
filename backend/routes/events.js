const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Validation middleware
const eventValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('status').optional().isIn(['BUSY', 'SWAPPABLE', 'SWAP_PENDING']).withMessage('Invalid status'),
];

// GET /api/events - Get all events for the logged-in user
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, user_id, title, start_time, end_time, status, created_at, updated_at 
       FROM events 
       WHERE user_id = $1 
       ORDER BY start_time ASC`,
      [req.user.userId]
    );

    res.json({ events: result.rows });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Server error while fetching events' });
  }
});

// GET /api/events/:id - Get a specific event
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT id, user_id, title, start_time, end_time, status, created_at, updated_at 
       FROM events 
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ event: result.rows[0] });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Server error while fetching event' });
  }
});

// POST /api/events - Create a new event
router.post('/', eventValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, startTime, endTime, status = 'BUSY' } = req.body;

    // Validate that end time is after start time
    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const result = await db.query(
      `INSERT INTO events (user_id, title, start_time, end_time, status) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, user_id, title, start_time, end_time, status, created_at, updated_at`,
      [req.user.userId, title, startTime, endTime, status]
    );

    res.status(201).json({
      message: 'Event created successfully',
      event: result.rows[0],
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Server error while creating event' });
  }
});

// PUT /api/events/:id - Update an event
router.put('/:id', eventValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { title, startTime, endTime, status } = req.body;

    // Validate that end time is after start time
    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // Check if event exists and belongs to user
    const checkResult = await db.query(
      'SELECT id, status FROM events WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Don't allow updating if event is in SWAP_PENDING status
    if (checkResult.rows[0].status === 'SWAP_PENDING' && status !== 'SWAP_PENDING') {
      return res.status(400).json({ 
        error: 'Cannot update event while swap is pending' 
      });
    }

    const result = await db.query(
      `UPDATE events 
       SET title = $1, start_time = $2, end_time = $3, status = $4, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $5 AND user_id = $6 
       RETURNING id, user_id, title, start_time, end_time, status, created_at, updated_at`,
      [title, startTime, endTime, status, id, req.user.userId]
    );

    res.json({
      message: 'Event updated successfully',
      event: result.rows[0],
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Server error while updating event' });
  }
});

// PATCH /api/events/:id/status - Update only the status of an event
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['BUSY', 'SWAPPABLE', 'SWAP_PENDING'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Check if event exists and belongs to user
    const checkResult = await db.query(
      'SELECT id, status FROM events WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Don't allow updating from SWAP_PENDING to other statuses manually
    if (checkResult.rows[0].status === 'SWAP_PENDING' && status !== 'SWAP_PENDING') {
      return res.status(400).json({ 
        error: 'Cannot change status while swap is pending' 
      });
    }

    const result = await db.query(
      `UPDATE events 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 AND user_id = $3 
       RETURNING id, user_id, title, start_time, end_time, status, created_at, updated_at`,
      [status, id, req.user.userId]
    );

    res.json({
      message: 'Event status updated successfully',
      event: result.rows[0],
    });
  } catch (error) {
    console.error('Update event status error:', error);
    res.status(500).json({ error: 'Server error while updating event status' });
  }
});

// DELETE /api/events/:id - Delete an event
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and belongs to user
    const checkResult = await db.query(
      'SELECT id, status FROM events WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Don't allow deleting if event is in SWAP_PENDING status
    if (checkResult.rows[0].status === 'SWAP_PENDING') {
      return res.status(400).json({ 
        error: 'Cannot delete event while swap is pending' 
      });
    }

    await db.query(
      'DELETE FROM events WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Server error while deleting event' });
  }
});

module.exports = router;
