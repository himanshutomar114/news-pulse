const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

const clustersRouter = require('./routes/clusters')
const timelineRouter = require('./routes/timeline')
const ingestRouter = require('./routes/ingest')

app.use('/clusters', clustersRouter)
app.use('/timeline', timelineRouter)
app.use('/ingest', ingestRouter)

app.get('/', (req, res) => {
  res.json({ status: 'News Pulse API running' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
})
