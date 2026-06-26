const express = require('express')
const router = express.Router()
const pool = require('../db')

// GET /clusters
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.id,
        c.label,
        COUNT(a.id) as article_count,
        MIN(a.published_at) as start_time,
        MAX(a.published_at) as end_time
      FROM clusters c
      LEFT JOIN articles a ON a.cluster_id = c.id
      GROUP BY c.id, c.label
      ORDER BY start_time DESC
    `)
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch clusters' })
  }
})

// GET /clusters/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid cluster ID' })

  try {
    const cluster = await pool.query(
      'SELECT * FROM clusters WHERE id = $1', [id]
    )
    if (cluster.rows.length === 0) {
      return res.status(404).json({ error: 'Cluster not found' })
    }

    const articles = await pool.query(
      'SELECT * FROM articles WHERE cluster_id = $1 ORDER BY published_at ASC',
      [id]
    )

    res.json({
      ...cluster.rows[0],
      articles: articles.rows
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch cluster' })
  }
})

module.exports = router
