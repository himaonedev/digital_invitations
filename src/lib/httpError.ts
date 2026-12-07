import type { Response } from 'express';
import { z } from 'zod';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function handleControllerError(res: Response, error: unknown) {
  if (error instanceof z.ZodError) {
    return res.status(400).json({ error: 'Periksa kembali data yang diisi.', issues: error.issues });
  }
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  const dbError = error as { code?: string; cause?: { code?: string }; status?: number };
  if ((dbError.cause?.code || dbError.code) === '23505') {
    return res.status(409).json({ error: 'Email, nama template, atau alamat sudah dipakai.' });
  }
  if (dbError.status === 400 || dbError.status === 413) {
    return res.status(dbError.status).json({ error: 'Permintaan tidak valid.' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Server sedang bermasalah.' });
}
