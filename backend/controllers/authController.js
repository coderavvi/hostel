import bcrypt from 'bcrypt';
import dbPromise from '../database.js';

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    console.log('Login attempt:', { username, password });
    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'All fields are required' });
    }

    // Try admin
    if (username === 'admin') {
      if (password === 'admin123') {
        req.session.user = {
          id: 0,
          name: 'Admin',
          username: 'admin',
          role: 'admin',
        };
        console.log('Session after admin login:', req.session);
        return res.json({ success: true, user: req.session.user });
      } else {
        return res
          .status(401)
          .json({ success: false, message: 'Incorrect admin password' });
      }
    }

    // Try supervisor
    const db = await dbPromise;
    const user = await db.get(
      'SELECT * FROM supervisors WHERE username = ?',
      username
    );
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: 'Supervisor not found' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: 'Incorrect supervisor password' });
    }
    req.session.user = {
      id: user.id,
      name: user.name,
      username: user.username,
      role: 'supervisor',
      hall: user.hall,
    };
    console.log('Session after supervisor login:', req.session);
    res.json({ success: true, user: req.session.user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export function logout(req, res) {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out' });
  });
}

export function checkSession(req, res) {
  console.log('Session on checkSession:', req.session);
  if (req.session && req.session.user) {
    res.json({ authenticated: true, user: req.session.user });
  } else {
    res.json({ authenticated: false });
  }
}
