import jwt from 'jsonwebtoken';

export function requireCustomer(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: please sign in.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.customer = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized: invalid or expired session.' });
  }
}
