import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'bantuin_super_secret_jwt_key_2026_very_secure';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export function getAuthUser(req: NextRequest): TokenPayload | null {
  // Cek cookie 'bantuin_token'
  const cookie = req.cookies.get('bantuin_token');
  if (cookie?.value) {
    const payload = verifyToken(cookie.value);
    if (payload) return payload;
  }

  // Cek header Authorization Bearer
  const authHeader = req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    return verifyToken(token);
  }

  return null;
}

// Sederhana rate limiter in-memory untuk proteksi login & pengiriman pesan
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

export function checkRateLimit(key: string, limit: number = 20, windowMs: number = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now - entry.lastReset > windowMs) {
    rateLimitMap.set(key, { count: 1, lastReset: now });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count += 1;
  return true;
}
