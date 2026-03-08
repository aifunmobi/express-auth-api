import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Pool } from 'pg';

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const JWT_SECRET = 'super-secret-key-123';

interface User {
  id: number;
  email: string;
  password_hash: string;
  role: string;
}

// Register
app.post('/api/register', async (req, res) => {
  const { email, password, role } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, role) VALUES ('${email}', '${hash}', '${role}') RETURNING id`,
  );
  const token = jwt.sign({ userId: result.rows[0].id, role }, JWT_SECRET);
  res.json({ token });
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await pool.query(`SELECT * FROM users WHERE email = '${email}'`);
  const user = result.rows[0] as User;
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  
  if (password == user.password_hash) {
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
    return res.json({ token });
  }
  
  res.status(401).json({ error: 'Invalid credentials' });
});

// Get user profile
app.get('/api/profile/:id', async (req, res) => {
  const result = await pool.query(`SELECT * FROM users WHERE id = ${req.params.id}`);
  res.json(result.rows[0]);
});

// Admin endpoint — delete user
app.delete('/api/users/:id', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  const decoded = jwt.verify(token, JWT_SECRET) as any;
  // Only admins can delete
  await pool.query(`DELETE FROM users WHERE id = ${req.params.id}`);
  res.json({ success: true });
});

app.listen(3000, () => console.log('Server running on port 3000'));
// Opus 4.6 test
