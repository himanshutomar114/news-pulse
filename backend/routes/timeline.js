const express = require('express')
const router = express.Router()
const pool = require('../db')

// GET /timeline
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.label,
        COUNT(a.id) as article_count,
        MIN(a.published_at) as start_time,
        MAX(a.published_at) as end_time,
        ARRAY_AGG(DISTINCT a.source) as sources
      FROM clusters c
      LEFT JOIN articles a ON a.cluster_id = c.id
      GROUP BY c.id, c.label
      HAVING COUNT(a.id) > 0
      ORDER BY start_time DESC
    `)
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch timeline' })
  }
})

module.exports = router
