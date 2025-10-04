const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// MySQL connection pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'priya',
  database: 'employee_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Utility to run queries with Promise
function query(sql, params) {
  return new Promise((resolve, reject) => {
    pool.execute(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// API endpoints

// Get all employees
app.get('/api/employees', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM employees', []);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get one employee by id
app.get('/api/employees/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const rows = await query('SELECT * FROM employees WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).send('Not found');
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Create employee
app.post('/api/employees', async (req, res) => {
  try {
    const { first_name, last_name, email, phone } = req.body;
    const result = await query(
      'INSERT INTO employees (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)',
      [first_name, last_name, email, phone]
    );
    const insertedId = result.insertId;
    res.status(201).json({ id: insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Update employee
app.put('/api/employees/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { first_name, last_name, email, phone } = req.body;
    await query(
      'UPDATE employees SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?',
      [first_name, last_name, email, phone, id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Delete employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await query('DELETE FROM employees WHERE id = ?', [id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});
app.get('/', (req, res) => {
  res.send('Welcome to the Employee API');
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});