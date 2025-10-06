import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
dotenv.config();

const dbPromise = open({
  filename: process.env.DATABASE_PATH || './hostel.db',
  driver: sqlite3.Database,
});

async function initializeDatabase() {
  const db = await dbPromise;
  await db.exec(`
    CREATE TABLE IF NOT EXISTS supervisors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      hall TEXT,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS cleaners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      hall TEXT,
      supervisor_id INTEGER,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (supervisor_id) REFERENCES supervisors(id) ON DELETE SET NULL
    );
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT,
      student_id TEXT,
      issue_type TEXT,
      description TEXT NOT NULL,
      image_path TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      supervisor_id INTEGER,
      cleaner_id INTEGER,
      category TEXT,
      FOREIGN KEY (supervisor_id) REFERENCES supervisors(id) ON DELETE SET NULL,
      FOREIGN KEY (cleaner_id) REFERENCES cleaners(id) ON DELETE SET NULL
    );
  `);

  // Seed supervisors if not present
  const supervisors = await db.all('SELECT * FROM supervisors');
  if (supervisors.length === 0) {
    const hash1 = await bcrypt.hash('supervisor1', 10);
    const hash2 = await bcrypt.hash('supervisor2', 10);
    await db.run(
      'INSERT INTO supervisors (name, username, hall, password) VALUES (?, ?, ?, ?)',
      ['Alice Smith', 'alice', 'Hall A', hash1]
    );
    await db.run(
      'INSERT INTO supervisors (name, username, hall, password) VALUES (?, ?, ?, ?)',
      ['Bob Jones', 'bob', 'Hall B', hash2]
    );
  }
  // Seed cleaners if not present
  const cleaners = await db.all('SELECT * FROM cleaners');
  if (cleaners.length === 0) {
    const hash = await bcrypt.hash('cleaner1', 10);
    await db.run(
      'INSERT INTO cleaners (name, username, hall, supervisor_id, password) VALUES (?, ?, ?, ?, ?)',
      ['Charlie', 'charlie', 'Hall A', 1, hash]
    );
    await db.run(
      'INSERT INTO cleaners (name, username, hall, supervisor_id, password) VALUES (?, ?, ?, ?, ?)',
      ['Daisy', 'daisy', 'Hall B', 2, hash]
    );
    await db.run(
      'INSERT INTO cleaners (name, username, hall, supervisor_id, password) VALUES (?, ?, ?, ?, ?)',
      ['Eve', 'eve', 'Hall A', 1, hash]
    );
  }
  // Seed reports if not present
  const reports = await db.all('SELECT * FROM reports');
  if (reports.length === 0) {
    await db.run(
      'INSERT INTO reports (student_name, student_id, issue_type, description, status) VALUES (?, ?, ?, ?, ?)',
      ['John Doe', 'S123', 'Plumbing', 'Leaking tap in bathroom', 'pending']
    );
    await db.run(
      'INSERT INTO reports (student_name, student_id, issue_type, description, status) VALUES (?, ?, ?, ?, ?)',
      [
        'Jane Roe',
        'S124',
        'Electrical',
        'Light not working in room 101',
        'in-progress',
      ]
    );
  }
}

initializeDatabase().catch(console.error);

export default dbPromise;
