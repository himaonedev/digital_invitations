import { redis } from '../database/redis'

export async function rateLimit(key: string, max: number, seconds: number) {
  const bucket = 'rate:' + key + ':' + Math.floor(Date.now() / (seconds * 1000))
  const [count] = await redis.multi().incr(bucket).expire(bucket, seconds).exec()
  return Number(count) <= max
}
