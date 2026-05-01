const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/projects — list all (with optional category filter)
router.get('/', async (req, res) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;
    let query = 'SELECT * FROM projects WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching projects:', err.message);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id — single project
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching project:', err.message);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// POST /api/projects — create project (protected in prod)
router.post('/', async (req, res) => {
  try {
    const { title, description, category, stack, emoji, color, demo_url, github_url, featured } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ error: 'title, description, and category are required' });
    }

    const result = await db.query(
      `INSERT INTO projects (title, description, category, stack, emoji, color, demo_url, github_url, featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [title, description, category, JSON.stringify(stack || []), emoji || '💻', color || '#1a1a1a', demo_url, github_url, featured || false]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating project:', err.message);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT /api/projects/:id — update project
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, stack, emoji, color, demo_url, github_url, featured } = req.body;

    const existing = await db.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const result = await db.query(
      `UPDATE projects SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        stack = COALESCE($4, stack),
        emoji = COALESCE($5, emoji),
        color = COALESCE($6, color),
        demo_url = COALESCE($7, demo_url),
        github_url = COALESCE($8, github_url),
        featured = COALESCE($9, featured),
        updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [title, description, category, stack ? JSON.stringify(stack) : null, emoji, color, demo_url, github_url, featured, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating project:', err.message);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project deleted', id });
  } catch (err) {
    console.error('Error deleting project:', err.message);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

module.exports = router;
