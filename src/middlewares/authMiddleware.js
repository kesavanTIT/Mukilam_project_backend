import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mukilam_academy_super_secure_secret_key_2026');

    let user = null;
    if (decoded.role === 'Student') {
      user = await prisma.student.findUnique({
        where: { id: decoded.id }
      });
      if (user) {
        req.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: 'Student'
        };
      }
    } else {
      user = await prisma.user.findUnique({
        where: { id: decoded.id }
      });
      if (user) {
        req.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        };
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User no longer exists' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' });
  }
};
