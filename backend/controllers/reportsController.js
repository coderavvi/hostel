// Get all reports for a specific supervisor
export async function getReportsBySupervisor(req, res) {
  try {
    const { supervisor_id } = req.query;
    if (!supervisor_id) {
      return res
        .status(400)
        .json({ success: false, message: 'supervisor_id is required' });
    }
    const db = await dbPromise;
    const reports = await db.all(
      `
      SELECT r.*, 
        s.name AS supervisor_name, 
        c.name AS cleaner_name
      FROM reports r
      LEFT JOIN supervisors s ON r.supervisor_id = s.id
      LEFT JOIN cleaners c ON r.cleaner_id = c.id
      WHERE r.supervisor_id = ?
      ORDER BY r.created_at DESC
    `,
      supervisor_id
    );
    res.json({ reports });
  } catch (err) {
    console.error('getReportsBySupervisor error:', err);
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch reports' });
  }
}

// Supervisor creates a fault report for a cleaner
export async function createSupervisorReport(req, res) {
  try {
    const { supervisor_id, cleaner_id, category, description } = req.body;
    if (!supervisor_id || !cleaner_id || !category || !description) {
      return res
        .status(400)
        .json({ success: false, message: 'All fields are required' });
    }
    const db = await dbPromise;
    const result = await db.run(
      'INSERT INTO reports (supervisor_id, cleaner_id, category, description, status) VALUES (?, ?, ?, ?, ?)',
      [supervisor_id, cleaner_id, category, description, 'pending']
    );
    res.status(201).json({
      success: true,
      message: 'Report submitted',
      reportId: result.lastID,
    });
  } catch (err) {
    console.error('createSupervisorReport error:', err);
    res
      .status(500)
      .json({ success: false, message: 'Failed to submit report' });
  }
}
import dbPromise from '../database.js';
import path from 'path';

export async function getAllReports(req, res) {
  try {
    const db = await dbPromise;
    const reports = await db.all(`
      SELECT r.*, 
        s.name AS supervisor_name, 
        c.name AS cleaner_name
      FROM reports r
      LEFT JOIN supervisors s ON r.supervisor_id = s.id
      LEFT JOIN cleaners c ON r.cleaner_id = c.id
      ORDER BY r.created_at DESC
    `);
    res.json({ reports });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch reports' });
  }
}

export async function createReport(req, res) {
  try {
    const { student_name, student_id, issue_type, description } = req.body;
    let image_path = null;
    if (!student_name || !student_id || !issue_type || !description) {
      return res.status(400).json({
        success: false,
        message: 'All fields except image are required',
      });
    }
    if (req.file) {
      image_path = req.file.filename;
    }
    const db = await dbPromise;
    const result = await db.run(
      'INSERT INTO reports (student_name, student_id, issue_type, description, image_path) VALUES (?, ?, ?, ?, ?)',
      [student_name, student_id, issue_type, description, image_path]
    );
    res.status(201).json({
      success: true,
      message: 'Report submitted',
      reportId: result.lastID,
    });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: 'Failed to submit report' });
  }
}

export async function getReport(req, res) {
  try {
    const { id } = req.params;
    const db = await dbPromise;
    const report = await db.get('SELECT * FROM reports WHERE id = ?', id);
    if (!report) {
      return res
        .status(404)
        .json({ success: false, message: 'Report not found' });
    }
    res.json({ report });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch report' });
  }
}

export async function updateReportStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending', 'in-progress', 'resolved'].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid status' });
    }
    const db = await dbPromise;
    await db.run('UPDATE reports SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: 'Failed to update status' });
  }
}
