import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SECRET_FILE = path.join(__dirname, 'data', '.jwt-secret');
const TOKEN_TTL = '24h';

let cachedSecret = null;

function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (cachedSecret) return cachedSecret;

  // Persist an auto-generated local secret inside gitignored server/data/ so sessions survive restarts
  try {
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
    fs.mkdirSync(path.dirname(SECRET_FILE), { recursive: true });
    cachedSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, cachedSecret, 'utf8');
  } catch {
    cachedSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedSecret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = (storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      username: admin.username,
      displayName: admin.displayName,
      role: 'admin',
    },
    getJwtSecret(),
    { expiresIn: TOKEN_TTL }
  );
}

export function verifyAdminToken(token) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (payload?.role !== 'admin') return null;
    return payload;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  req.admin = payload;
  next();
}
