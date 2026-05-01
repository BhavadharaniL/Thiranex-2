const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/skills
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM skills ORDER BY category, proficiency DESC');
    
    // Group by category
    const grouped = result.rows.reduce((acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill);
      return acc;
    }, {});

    res.json(grouped);
  } catch (err) {
    console.error('Error fetching skills:', err.message);
    // Return static data as fallback
    res.json({
      Frontend: [
        { name: 'React / Next.js', proficiency: 95 },
        { name: 'TypeScript', proficiency: 88 },
        { name: 'CSS / Tailwind', proficiency: 92 },
        { name: 'Vue.js', proficiency: 75 }
      ],
      Backend: [
        { name: 'Node.js / Express', proficiency: 90 },
        { name: 'Python / Django', proficiency: 82 },
        { name: 'PostgreSQL / MySQL', proficiency: 87 },
        { name: 'MongoDB', proficiency: 85 }
      ],
      DevOps: [
        { name: 'Docker / Kubernetes', proficiency: 78 },
        { name: 'AWS / GCP', proficiency: 80 },
        { name: 'CI/CD', proficiency: 85 },
        { name: 'Linux / Shell', proficiency: 83 }
      ]
    });
  }
});

// POST /api/skills
router.post('/', async (req, res) => {
  try {
    const { name, category, proficiency, icon } = req.body;
    if (!name || !category || !proficiency) {
      return res.status(400).json({ error: 'name, category, and proficiency are required' });
    }
    const result = await db.query(
      'INSERT INTO skills (name, category, proficiency, icon) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, category, proficiency, icon]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating skill:', err.message);
    res.status(500).json({ error: 'Failed to create skill' });
  }
});

module.exports = router;
