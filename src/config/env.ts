export const appDomain = process.env.APP_DOMAIN || 'localhost'
export const apiPort = Number(process.env.API_PORT || 4000)
export const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

export function getDatabaseUrl() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL wajib diisi')
  return url
}
