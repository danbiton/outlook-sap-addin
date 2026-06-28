import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import opportunitiesRouter from './routes/opportunities.routes'
import saveEmailRouter     from './routes/saveEmail.routes'
import contactsRouter      from './routes/contacts.routes'

const app  = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.use('/api/opportunities', opportunitiesRouter)
app.use('/api/save-email',    saveEmailRouter)
app.use('/api/contacts',      contactsRouter)

const webDist = path.join(__dirname, '../../web/dist')
app.use(express.static(webDist))
app.get('*', (_req, res) => res.sendFile(path.join(webDist, 'index.html')))

app.listen(PORT, () => console.log(`[BFF] running on http://localhost:${PORT}`))
