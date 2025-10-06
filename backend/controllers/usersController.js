// Get cleaners assigned to a specific supervisor
export async function getCleanersBySupervisor(req, res) {
  try {
    const { supervisor_id } = req.query;
    if (!supervisor_id) {
      return res
        .status(400)
        .json({ success: false, message: 'supervisor_id is required' });
    }
    const db = await dbPromise;
    const cleaners = await db.all(
      `SELECT cleaners.id, cleaners.name, cleaners.username, cleaners.hall, cleaners.supervisor_id, supervisors.name as supervisor_name FROM cleaners LEFT JOIN supervisors ON cleaners.supervisor_id = supervisors.id WHERE cleaners.supervisor_id = ?`,
      supervisor_id
    );
    res.json({ cleaners });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch cleaners' });
  }
}
import bcrypt from 'bcrypt';
import dbPromise from '../database.js';

export async function getAllUsers(req, res) {
  try {
    const db = await dbPromise;
    const supervisors = await db.all(
      'SELECT id, name, username, hall FROM supervisors'
    );
    const cleaners = await db.all(
      `SELECT cleaners.id, cleaners.name, cleaners.username, cleaners.hall, cleaners.supervisor_id, supervisors.name as supervisor_name FROM cleaners LEFT JOIN supervisors ON cleaners.supervisor_id = supervisors.id`
    );
    res.json({ supervisors, cleaners });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
}

export async function createUser(req, res) {
  try {
    const { name, username, password, hall, role, supervisor_id } = req.body;
    if (!name || !username || !password || !hall || !role) {
      return res
        .status(400)
        .json({ success: false, message: 'All fields are required' });
    }
    const db = await dbPromise;
    const hash = await bcrypt.hash(password, 10);
    let result;
    if (role === 'supervisor') {
      result = await db.run(
        'INSERT INTO supervisors (name, username, hall, password) VALUES (?, ?, ?, ?)',
        [name, username, hall, hash]
      );
    } else if (role === 'cleaner') {
      if (!supervisor_id) {
        return res.status(400).json({
          success: false,
          message: 'Supervisor is required for cleaner',
        });
      }
      result = await db.run(
        'INSERT INTO cleaners (name, username, hall, supervisor_id, password) VALUES (?, ?, ?, ?, ?)',
        [name, username, hall, supervisor_id, hash]
      );
    } else {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    res
      .status(201)
      .json({ success: true, message: 'User created', userId: result.lastID });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create user' });
  }
}

export async function updateUser(req, res) {
  try {
    const { name, username, password, hall, role, supervisor_id } = req.body;
    const { id } = req.params;
    const db = await dbPromise;
    let hash;
    if (password) {
      hash = await bcrypt.hash(password, 10);
    }
    // Fetch current role
    let currentRole = null;
    let user = await db.get('SELECT * FROM supervisors WHERE id = ?', id);
    if (user) currentRole = 'supervisor';
    else {
      user = await db.get('SELECT * FROM cleaners WHERE id = ?', id);
      if (user) currentRole = 'cleaner';
    }
    if (!currentRole) {
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });
    }
    // Handle role change
    if (currentRole !== role) {
      if (role === 'supervisor') {
        // Move to supervisors
        await db.run('DELETE FROM cleaners WHERE id = ?', id);
        const newId = (
          await db.run(
            'INSERT INTO supervisors (name, username, hall, password) VALUES (?, ?, ?, ?)',
            [name, username, hall, hash || user.password]
          )
        ).lastID;
        return res.json({
          success: true,
          message: 'Role changed to supervisor',
          userId: newId,
        });
      } else if (role === 'cleaner') {
        await db.run('DELETE FROM supervisors WHERE id = ?', id);
        if (!supervisor_id) {
          return res.status(400).json({
            success: false,
            message: 'Supervisor is required for cleaner',
          });
        }
        const newId = (
          await db.run(
            'INSERT INTO cleaners (name, username, hall, supervisor_id, password) VALUES (?, ?, ?, ?, ?)',
            [name, username, hall, supervisor_id, hash || user.password]
          )
        ).lastID;
        return res.json({
          success: true,
          message: 'Role changed to cleaner',
          userId: newId,
        });
      } else {
        return res
          .status(400)
          .json({ success: false, message: 'Invalid role' });
      }
    } else {
      // Update in place
      if (currentRole === 'supervisor') {
        await db.run(
          'UPDATE supervisors SET name=?, hall=?, password=? WHERE id=?',
          [name, hall, hash || user.password, id]
        );
      } else {
        await db.run(
          'UPDATE cleaners SET name=?, hall=?, password=?, supervisor_id=? WHERE id=?',
          [name, hall, hash || user.password, supervisor_id, id]
        );
      }
      return res.json({ success: true, message: 'User updated' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.query;
    const db = await dbPromise;
    if (role === 'supervisor') {
      await db.run('DELETE FROM supervisors WHERE id = ?', id);
      await db.run(
        'UPDATE cleaners SET supervisor_id = NULL WHERE supervisor_id = ?',
        id
      );
    } else if (role === 'cleaner') {
      await db.run('DELETE FROM cleaners WHERE id = ?', id);
    } else {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
}
