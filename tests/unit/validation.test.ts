import { describe, expect, test } from 'bun:test'
import { slugSchema as slug } from '../../src/lib/validation'
import { accountSchema as account } from '../../src/modules/auth/auth.schema'
import { invitationSchema as invitation } from '../../src/modules/invitations/invitation.schema'
import { guestRsvpSchema as guest } from '../../src/modules/public/public.schema'
import { templateSchema as template } from '../../src/modules/templates/template.schema'

const draft = {
  slug: 'aldo-desi',
  templateId: '88ef62a1-8eaa-4c57-9e3a-9f4a699c1439',
  names: 'Aldo & Desi',
  photo: '',
  date: '',
  location: '',
  maps: '',
  story: '',
}

describe('akun', () => {
  test('menormalkan email', () => {
    expect(account.parse({ email: 'Aldo@Example.com', password: 'password-ku' }).email)
      .toBe('aldo@example.com')
  })

  test('menolak email invalid dan kata sandi pendek', () => {
    expect(account.safeParse({ email: 'aldo', password: '123' }).error?.issues.map(issue => issue.path))
      .toEqual([['email'], ['password']])
  })
})

describe('slug undangan', () => {
  test('menghapus spasi luar dan memakai huruf kecil', () => {
    expect(slug.parse('  Aldo-Desi  ')).toBe('aldo-desi')
  })

  test.each(['admin', 'API', 'ab', '-aldo', 'aldo--desi', 'aldo.desi', 'aldo/desi', 'a'.repeat(51)])(
    'menolak alamat %s',
    value => expect(slug.safeParse(value).success).toBe(false),
  )
})

describe('draf undangan', () => {
  test('mengizinkan tanggal, lokasi, dan foto kosong saat menyimpan draf', () => {
    expect(invitation.parse(draft)).toEqual(draft)
  })

  test('menerima tanggal acara dan URL HTTPS', () => {
    expect(invitation.safeParse({
      ...draft, date: '2028-02-29', photo: 'https://example.com/cover.jpg',
    }).success).toBe(true)
  })

  test('menolak tanggal mustahil, ID template invalid, dan protokol selain HTTP(S)', () => {
    const invalid = invitation.safeParse({
      ...draft, date: '2027-02-29', templateId: 'kebun', maps: 'ftp://example.com/map',
    })
    expect(invalid.error?.issues.map(issue => issue.path[0]).sort()).toEqual(['date', 'maps', 'templateId'])
  })
})

describe('template dan RSVP', () => {
  test('menerima layout bawaan dengan warna enam digit', () => {
    expect(template.safeParse({ name: 'Kebun', layout: 'garden', accent: '#52644b', active: true }).success)
      .toBe(true)
  })

  test('menolak layout yang tidak tersedia dan format warna invalid', () => {
    const invalid = template.safeParse({ name: 'Kebun', layout: 'modern', accent: 'green', active: true })
    expect(invalid.error?.issues.map(issue => issue.path)).toEqual([['layout'], ['accent']])
  })

  test.each([1, 10])('menerima jumlah tamu %i', guests => {
    expect(guest.parse({ name: '  Dimas ', attending: true, guests }).name).toBe('Dimas')
  })

  test.each([0, 11, 1.5])('menolak jumlah tamu %p', guests => {
    expect(guest.safeParse({ name: 'Dimas', attending: true, guests }).success).toBe(false)
  })
})
