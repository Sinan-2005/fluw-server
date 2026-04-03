const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { query } = require('./db');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'fluw_super_secret_key';

const verifyToken = (req, res, next) => {
  const bearerHeader = req.headers['authorization'];
  if (typeof bearerHeader !== 'undefined') {
    const token = bearerHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ success: false, message: "Invalid or expired token" });
      }
      req.admin = decoded;
      next();
    });
  } else {
    res.status(401).json({ success: false, message: "Token required for access" });
  }
};

const app = express();
app.use(cors());
app.use(express.json());

// Setup Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Auth
app.post('/api/admin/login', async (req, res) => {
  const { admin_email, admin_password } = req.body;
  try {
    const { rows } = await query(
      'SELECT * FROM admins WHERE admin_email = $1 AND admin_password = $2',
      [admin_email, admin_password]
    );

    if (rows.length > 0) {
      const token = jwt.sign({ email: rows[0].admin_email }, JWT_SECRET, { expiresIn: '8h' });
      res.json({ success: true, message: "Logged in successfully", token, admin: { email: rows[0].admin_email } });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Packages
app.get('/api/packages', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM packages');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/packages', verifyToken, async (req, res) => {
  const data = req.body;
  const id = crypto.randomUUID();
  data.id = id;

  const fields = Object.keys(data);
  const values = fields.map(k => data[k]);
  
  const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
  const columns = fields.map(f => `"${f}"`).join(', ');

  try {
    await query(
      `INSERT INTO packages (${columns}) VALUES (${placeholders})`,
      values
    );
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/packages/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  
  // Extract fields to update dynamically
  const fields = Object.keys(data).filter(k => k !== 'id');
  const values = fields.map(k => data[k]);
  
  if (fields.length === 0) return res.json({ success: true });

  const setClause = fields.map((f, i) => `"${f}" = $${i + 1}`).join(', ');
  
  try {
    await query(
      `UPDATE packages SET ${setClause} WHERE id = $${fields.length + 1}`,
      [...values, id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/packages/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM packages WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Digital Assistant
app.get('/api/digital_assistant', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM digital_assistant');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/digital_assistant', verifyToken, async (req, res) => {
  const data = req.body;
  const id = crypto.randomUUID();
  data.id = id;

  const fields = Object.keys(data);
  const values = fields.map(k => data[k]);
  
  const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
  const columns = fields.map(f => `"${f}"`).join(', ');

  try {
    await query(
      `INSERT INTO digital_assistant (${columns}) VALUES (${placeholders})`,
      values
    );
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/digital_assistant/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  
  const fields = Object.keys(data).filter(k => k !== 'id');
  const values = fields.map(k => data[k]);
  
  if (fields.length === 0) return res.json({ success: true });

  const setClause = fields.map((f, i) => `"${f}" = $${i + 1}`).join(', ');
  
  try {
    await query(
      `UPDATE digital_assistant SET ${setClause} WHERE id = $${fields.length + 1}`,
      [...values, id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/digital_assistant/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM digital_assistant WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Custom Packages
app.get('/api/custom_packages', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM custom_packages');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/custom_packages', verifyToken, async (req, res) => {
  const id = crypto.randomUUID();
  const { category, services } = req.body;
  
  try {
    await query(
      `INSERT INTO custom_packages (id, category, services) VALUES ($1, $2, $3::jsonb)`,
      [id, category, JSON.stringify(services || [])]
    );
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/custom_packages/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { category, services } = req.body;
  
  try {
    await query(
      `UPDATE custom_packages SET category = $1, services = $2::jsonb WHERE id = $3`,
      [category, JSON.stringify(services), id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/custom_packages/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM custom_packages WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Contact Submissions
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, service, message } = req.body;
  
  if (!name || !email || !phone || !service) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    await query(
      `INSERT INTO contact_submissions (name, email, phone, service, message) VALUES ($1, $2, $3, $4, $5)`,
      [name, email, phone, service, message]
    );
    res.status(201).json({ success: true, message: "Submission received" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contact', verifyToken, async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM contact_submissions ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
