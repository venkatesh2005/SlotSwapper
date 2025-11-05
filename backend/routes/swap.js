const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// GET /api/swappable-slots - Get all swappable slots from other users
router.get('/swappable-slots', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT e.id, e.user_id, e.title, e.start_time, e.end_time, e.status, 
              u.name as owner_name, u.email as owner_email
       FROM events e
       JOIN users u ON e.user_id = u.id
       WHERE e.status = 'SWAPPABLE' AND e.user_id != $1
       ORDER BY e.start_time ASC`,
      [req.user.userId]
    );

    res.json({ slots: result.rows });
  } catch (error) {
    console.error('Get swappable slots error:', error);
    res.status(500).json({ error: 'Server error while fetching swappable slots' });
  }
});

// POST /api/swap-request - Create a swap request
router.post('/swap-request', [
  body('mySlotId').isInt().withMessage('Valid mySlotId is required'),
  body('theirSlotId').isInt().withMessage('Valid theirSlotId is required'),
], async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { mySlotId, theirSlotId } = req.body;

    // Start transaction
    await client.query('BEGIN');

    // Verify mySlot exists, belongs to user, and is SWAPPABLE
    const mySlotResult = await client.query(
      'SELECT id, user_id, status FROM events WHERE id = $1',
      [mySlotId]
    );

    if (mySlotResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Your slot not found' });
    }

    const mySlot = mySlotResult.rows[0];

    if (mySlot.user_id !== req.user.userId) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'You do not own this slot' });
    }

    if (mySlot.status !== 'SWAPPABLE') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Your slot must be SWAPPABLE to request a swap' });
    }

    // Verify theirSlot exists, does NOT belong to user, and is SWAPPABLE
    const theirSlotResult = await client.query(
      'SELECT id, user_id, status FROM events WHERE id = $1',
      [theirSlotId]
    );

    if (theirSlotResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Target slot not found' });
    }

    const theirSlot = theirSlotResult.rows[0];

    if (theirSlot.user_id === req.user.userId) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cannot swap with your own slot' });
    }

    if (theirSlot.status !== 'SWAPPABLE') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Target slot is not available for swapping' });
    }

    // Check if there's already a pending request for these slots
    const existingRequest = await client.query(
      `SELECT id FROM swap_requests 
       WHERE (requester_slot_id = $1 OR owner_slot_id = $1 OR 
              requester_slot_id = $2 OR owner_slot_id = $2)
       AND status = 'PENDING'`,
      [mySlotId, theirSlotId]
    );

    if (existingRequest.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        error: 'One or both slots already have a pending swap request' 
      });
    }

    // Create swap request
    const swapRequestResult = await client.query(
      `INSERT INTO swap_requests (requester_id, requester_slot_id, owner_id, owner_slot_id, status)
       VALUES ($1, $2, $3, $4, 'PENDING')
       RETURNING id, requester_id, requester_slot_id, owner_id, owner_slot_id, status, created_at`,
      [req.user.userId, mySlotId, theirSlot.user_id, theirSlotId]
    );

    // Update both slots to SWAP_PENDING
    await client.query(
      `UPDATE events SET status = 'SWAP_PENDING', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 OR id = $2`,
      [mySlotId, theirSlotId]
    );

    // Commit transaction
    await client.query('COMMIT');

    res.status(201).json({
      message: 'Swap request created successfully',
      swapRequest: swapRequestResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create swap request error:', error);
    res.status(500).json({ error: 'Server error while creating swap request' });
  } finally {
    client.release();
  }
});

// GET /api/swap-requests/incoming - Get incoming swap requests
router.get('/swap-requests/incoming', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT sr.id, sr.requester_id, sr.requester_slot_id, sr.owner_id, sr.owner_slot_id, 
              sr.status, sr.created_at,
              u.name as requester_name, u.email as requester_email,
              e1.title as requester_slot_title, e1.start_time as requester_slot_start, 
              e1.end_time as requester_slot_end,
              e2.title as my_slot_title, e2.start_time as my_slot_start, 
              e2.end_time as my_slot_end
       FROM swap_requests sr
       JOIN users u ON sr.requester_id = u.id
       JOIN events e1 ON sr.requester_slot_id = e1.id
       JOIN events e2 ON sr.owner_slot_id = e2.id
       WHERE sr.owner_id = $1 AND sr.status = 'PENDING'
       ORDER BY sr.created_at DESC`,
      [req.user.userId]
    );

    res.json({ requests: result.rows });
  } catch (error) {
    console.error('Get incoming requests error:', error);
    res.status(500).json({ error: 'Server error while fetching incoming requests' });
  }
});

// GET /api/swap-requests/outgoing - Get outgoing swap requests
router.get('/swap-requests/outgoing', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT sr.id, sr.requester_id, sr.requester_slot_id, sr.owner_id, sr.owner_slot_id, 
              sr.status, sr.created_at,
              u.name as owner_name, u.email as owner_email,
              e1.title as my_slot_title, e1.start_time as my_slot_start, 
              e1.end_time as my_slot_end,
              e2.title as their_slot_title, e2.start_time as their_slot_start, 
              e2.end_time as their_slot_end
       FROM swap_requests sr
       JOIN users u ON sr.owner_id = u.id
       JOIN events e1 ON sr.requester_slot_id = e1.id
       JOIN events e2 ON sr.owner_slot_id = e2.id
       WHERE sr.requester_id = $1 AND sr.status = 'PENDING'
       ORDER BY sr.created_at DESC`,
      [req.user.userId]
    );

    res.json({ requests: result.rows });
  } catch (error) {
    console.error('Get outgoing requests error:', error);
    res.status(500).json({ error: 'Server error while fetching outgoing requests' });
  }
});

// POST /api/swap-response/:requestId - Respond to a swap request
router.post('/swap-response/:requestId', [
  body('accept').isBoolean().withMessage('Accept field must be a boolean'),
], async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { requestId } = req.params;
    const { accept } = req.body;

    // Start transaction
    await client.query('BEGIN');

    // Get swap request details
    const swapRequestResult = await client.query(
      `SELECT id, requester_id, requester_slot_id, owner_id, owner_slot_id, status
       FROM swap_requests WHERE id = $1`,
      [requestId]
    );

    if (swapRequestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Swap request not found' });
    }

    const swapRequest = swapRequestResult.rows[0];

    // Verify the user is the owner of the slot
    if (swapRequest.owner_id !== req.user.userId) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'You are not authorized to respond to this request' });
    }

    // Check if request is still pending
    if (swapRequest.status !== 'PENDING') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'This swap request has already been processed' });
    }

    if (accept) {
      // ACCEPT: Exchange the owners of the two slots
      
      // Get current slot details
      const slotsResult = await client.query(
        'SELECT id, user_id FROM events WHERE id = $1 OR id = $2',
        [swapRequest.requester_slot_id, swapRequest.owner_slot_id]
      );

      if (slotsResult.rows.length !== 2) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'One or both slots no longer exist' });
      }

      // Swap the user_id (owner) of both events and set status to BUSY
      await client.query(
        `UPDATE events 
         SET user_id = CASE 
           WHEN id = $1 THEN $3::integer
           WHEN id = $2 THEN $4::integer
         END,
         status = 'BUSY',
         updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 OR id = $2`,
        [
          swapRequest.requester_slot_id, 
          swapRequest.owner_slot_id,
          swapRequest.owner_id,
          swapRequest.requester_id
        ]
      );

      // Update swap request status to ACCEPTED
      await client.query(
        `UPDATE swap_requests 
         SET status = 'ACCEPTED', updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1`,
        [requestId]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Swap request accepted successfully',
        swapRequest: { ...swapRequest, status: 'ACCEPTED' },
      });
    } else {
      // REJECT: Set both slots back to SWAPPABLE
      
      await client.query(
        `UPDATE events 
         SET status = 'SWAPPABLE', updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1 OR id = $2`,
        [swapRequest.requester_slot_id, swapRequest.owner_slot_id]
      );

      // Update swap request status to REJECTED
      await client.query(
        `UPDATE swap_requests 
         SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1`,
        [requestId]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Swap request rejected successfully',
        swapRequest: { ...swapRequest, status: 'REJECTED' },
      });
    }
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Swap response error:', error);
    res.status(500).json({ error: 'Server error while processing swap response' });
  } finally {
    client.release();
  }
});

module.exports = router;
