import express from 'express'
import cookieParser from 'cookie-parser'
import { apiRoutes } from './routes'
import { handleError } from './middleware/error'

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '24kb' }), cookieParser())
app.use('/api', apiRoutes)
app.use(handleError)
