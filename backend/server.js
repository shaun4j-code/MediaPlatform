// server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Utility: safe JSON read
function readJSON(filePath, defaultValue = []) {
  if (!fs.existsSync(filePath)) return defaultValue;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(raw);

    // If users.json empty, add sample users
    if (filePath === './users.json' && data.length === 0) {
      const sampleUsers = [
        { id: 1, name: "Admin User", email: "admin@example.com", password: "1234", role: "admin", level: 10, contactNumber: "1234567890", createdAt: new Date().toISOString() },
        { id: 2, name: "Desk User", email: "desk@example.com", password: "1234", role: "desk", level: 5, contactNumber: "0987654321", createdAt: new Date().toISOString() }
      ];
      fs.writeFileSync(filePath, JSON.stringify(sampleUsers, null, 2));
      return sampleUsers;
    }

    return data;
  } catch (err) {
    console.error(`Error parsing JSON from ${filePath}:`, err.message);
    return defaultValue;
  }
}

// File paths
const USERS_PATH = './users.json';
const ROLES_PATH = './roles.json';

// SQLite DB for attendance
const db = new sqlite3.Database('./database.db');
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      role TEXT,
      level TEXT,
      lastAttendance TEXT
    )
  `);
});

// Attendance endpoint
app.post('/attendance', (req, res) => {
  const { name, role, level } = req.body;
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO attendance (name, role, level, lastAttendance) VALUES (?, ?, ?, ?)`,
    [name, role, level, now],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ status: 'attendance logged' });
    }
  );
});

// Users endpoints
app.get('/api/users', (req, res) => {
  const users = readJSON(USERS_PATH);
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const { name, email, password, role, level, contactNumber } = req.body;
  const users = readJSON(USERS_PATH);

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Email already exists' });
  }

  const newUser = {
    id: users.length ? users[users.length - 1].id + 1 : 1,
    name,
    email,
    password,
    role,
    level,
    contactNumber,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
  res.json({ message: 'User added', user: newUser });
});

app.put('/api/users/:id', (req, res) => {
  const users = readJSON(USERS_PATH);
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return res.status(404).json({ message: 'User not found' });

  const updatedUser = { ...users[index], ...req.body, id };
  users[index] = updatedUser;
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
  res.json({ message: 'User updated', user: updatedUser });
});

app.delete('/api/users/:id', (req, res) => {
  const users = readJSON(USERS_PATH);
  const id = parseInt(req.params.id);
  const newUsers = users.filter(u => u.id !== id);
  fs.writeFileSync(USERS_PATH, JSON.stringify(newUsers, null, 2));
  res.json({ message: 'User deleted' });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(USERS_PATH);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  res.json({ id: user.id, name: user.name, role: user.role });
});

// Roles endpoint
app.get('/api/roles', (req, res) => {
  const roles = readJSON(ROLES_PATH);
  res.json(roles);
});

// Root test
app.get('/', (req, res) => {
  res.send('Media Platform Backend Running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});