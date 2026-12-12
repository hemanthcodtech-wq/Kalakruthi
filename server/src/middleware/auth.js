import jwt from 'jsonwebtoken';

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: missing token' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    if (payload.role !== 'Owner' && payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access only.' });
    }
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized: invalid token' });
  }
}
