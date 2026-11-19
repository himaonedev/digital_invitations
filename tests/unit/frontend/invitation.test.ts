import { describe, expect, test } from 'bun:test'
import { buildRsvpPayload, formatEventDate, publicInvitationLink, resolveInvitationView } from '../../../app/utils/invitation'

describe('alamat undangan', () => {
  test('domain utama membuka dashboard', () => {
    expect(resolveInvitationView(new URL('https://undangandigital.com/dashboard'), 'undangandigital.com'))
      .toEqual({ kind: 'dashboard' })
  })

  test('subdomain selalu merujuk ke undangan publik', () => {
    expect(resolveInvitationView(new URL('https://aldo-desi.undangandigital.com/preview/abc'), 'undangandigital.com'))
      .toEqual({ kind: 'public', slug: 'aldo-desi' })
  })

  test('menerima link publik lokal dengan trailing slash', () => {
    expect(resolveInvitationView(new URL('http://localhost:3000/i/aldo-desi/'), 'localhost'))
      .toEqual({ kind: 'public', slug: 'aldo-desi' })
  })

  test('subdomain localhost merender undangan publik', () => {
    expect(resolveInvitationView(new URL('http://aldo-desi.localhost:3000'), 'localhost'))
      .toEqual({ kind: 'public', slug: 'aldo-desi' })
  })

  test('pratinjau berada di domain dashboard', () => {
    const id = '88ef62a1-8eaa-4c57-9e3a-9f4a699c1439'
    expect(resolveInvitationView(new URL('http://localhost:3000/preview/' + id), 'localhost'))
      .toEqual({ kind: 'preview', id })
  })

  test('menjaga suffix domain yang benar', () => {
    expect(resolveInvitationView(new URL('https://aldo-desi.undangandigital.com.example.org'), 'undangandigital.com'))
      .toEqual({ kind: 'dashboard' })
  })

  test('link yang dibuat cocok dengan mode lokal dan domain publik', () => {
    expect(publicInvitationLink('aldo-desi', 'localhost')).toBe('/i/aldo-desi')
    expect(publicInvitationLink('aldo-desi', 'undangandigital.com')).toBe('https://aldo-desi.undangandigital.com')
  })
})

describe('tanggal acara', () => {
  test('menggunakan tanggal kalender yang sama di semua zona waktu', () => {
    expect(formatEventDate('2027-04-10')).toBe('Sabtu, 10 April 2027')
  })

  test('memakai teks pengganti untuk tanggal kosong', () => {
    expect(formatEventDate('')).toBe('Tanggal menyusul')
  })
})

describe('payload RSVP', () => {
  test('mempertahankan jumlah tamu ketika hadir', () => {
    const input = { name: 'Dimas', attending: true, guests: 4 }
    expect(buildRsvpPayload(input)).toEqual(input)
  })

  test('mengisi jumlah minimum yang diterima API jika input jumlah tamu disembunyikan', () => {
    const input = { name: 'Dimas', attending: false, guests: 0 }
    expect(buildRsvpPayload(input)).toEqual({ ...input, guests: 1 })
    expect(input.guests).toBe(0)
  })
})

