import process from 'node:process'
import { createAuthHandler } from '../server/auth.js'

export default createAuthHandler(process.env)
