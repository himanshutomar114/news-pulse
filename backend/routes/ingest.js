const express = require('express')
const router = express.Router()
const { spawn } = require('child_process')
const { v4: uuidv4 } = require('uuid')

const jobs = {}

const PYTHON = '/Users/himashutomar/Desktop/News Pulse /news-pulse/scraper/venv/bin/python3'
const SCRAPER_DIR = '/Users/himashutomar/Desktop/News Pulse /news-pulse/scraper'

router.post('/trigger', (req, res) => {
  const jobId = uuidv4()
  jobs[jobId] = { status: 'running', startedAt: new Date() }

  const python = spawn(PYTHON, ['main.py'], { cwd: SCRAPER_DIR })

  python.stdout.on('data', (data) => console.log(`[scraper] ${data}`))
  python.stderr.on('data', (data) => console.error(`[scraper error] ${data}`))
  python.on('error', (err) => {
    console.error('Failed to start scraper:', err)
    jobs[jobId].status = 'error'
  })
  python.on('close', (code) => {
    jobs[jobId].status = code === 0 ? 'done' : 'error'
    jobs[jobId].finishedAt = new Date()
  })

  res.json({ jobId })
})

router.get('/status/:jobId', (req, res) => {
  const job = jobs[req.params.jobId]
  if (!job) return res.status(404).json({ error: 'Job not found' })
  res.json(job)
})

module.exports = router
