import { describe, expect, mock, test } from 'bun:test'
import type { Request, Response } from 'express'
import { appDomain } from '../../src/config/env'
import { checkOrigin } from '../../src/middleware/origin'

const dashboard = appDomain === 'localhost' ? 'http://localhost:3000' : 'https://' + appDomain

function runCheck(method: string, path: string, headers: Record<string, string>) {
  const next = mock(() => {})
  const json = mock((_body: unknown) => {})
  const status = mock((_code: number) => ({ json }))
  const request = { method, path, get: (name: string) => headers[name] }

  checkOrigin(request as Request, { status } as unknown as Response, next)

  return { next, status, json }
}

describe('pemeriksaan asal request API', () => {
  test('meneruskan GET meskipun berasal dari situs lain', () => {
    const result = runCheck('GET', '/public/aldo-desi', { 'sec-fetch-site': 'cross-site' })
    expect(result.next).toHaveBeenCalledTimes(1)
    expect(result.status).not.toHaveBeenCalled()
  })

  test('meneruskan perubahan dari dashboard', () => {
    const result = runCheck('PATCH', '/invitations/id', { origin: dashboard, 'sec-fetch-site': 'same-origin' })
    expect(result.next).toHaveBeenCalledTimes(1)
  })

  test('menolak perubahan undangan dari subdomain sesama situs', () => {
    const result = runCheck('POST', '/invitations/id/publish', { 'sec-fetch-site': 'same-site' })
    expect(result.status).toHaveBeenCalledWith(403)
    expect(result.json).toHaveBeenCalledWith({ error: 'Asal permintaan tidak diizinkan.' })
    expect(result.next).not.toHaveBeenCalled()
  })

  test('mengizinkan RSVP dari halaman undangan', () => {
    const result = runCheck('POST', '/public/aldo-desi/rsvps', { 'sec-fetch-site': 'same-site' })
    expect(result.next).toHaveBeenCalledTimes(1)
  })

  test('menolak pengiriman RSVP lintas situs', () => {
    const result = runCheck('POST', '/public/aldo-desi/rsvps', { 'sec-fetch-site': 'cross-site' })
    expect(result.status).toHaveBeenCalledWith(403)
    expect(result.next).not.toHaveBeenCalled()
  })

  test('memeriksa Origin jika browser tidak mengirim Sec-Fetch-Site', () => {
    const result = runCheck('POST', '/auth/login', { origin: 'https://example.com' })
    expect(result.status).toHaveBeenCalledWith(403)
  })
})
