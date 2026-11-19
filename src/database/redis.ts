import { createClient } from 'redis'
import { redisUrl } from '../config/env'

export const redis = createClient({ url: redisUrl })
redis.on('error', error => console.error('Redis:', error.message))
