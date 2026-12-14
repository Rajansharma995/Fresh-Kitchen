import jwt from 'jsonwebtoken';

const TOKEN_LIFETIME = '7d';

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long');
  }
  return secret;
};

// The token only carries the user's id and role. Never put passwords or private data in a JWT:
// anyone holding the token can read its contents (it is signed, not encrypted).
export const createToken = (user) =>
  jwt.sign({ sub: String(user.id), role: user.role }, getSecret(), { expiresIn: TOKEN_LIFETIME });

export const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email, role: row.role });

// Middleware: reads "Authorization: Bearer <token>" and sets req.user, or answers 401.
export const requireAuth = (req, res, next) => {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please sign in first.' });
  }
  try {
    const payload = jwt.verify(token, getSecret());
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
};

// Middleware: only lets admins through. Use after requireAuth.
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admins only.' });
  }
  next();
};
