import jwt from 'jsonwebtoken';

const SECRET_KEY = 'mysecretkey'; // must match auth.service.js

// middleware to check JWT token

export function authenticate(req, res, next) {
    const authHeader = req.headers['authorization'];
    if(!authHeader) return res.status(401).json({message: 'No token provided'});

    const token = authHeader.split(' ')[1] // Bearer TOKEN

    if(!token) return res.status(401).json({message: 'Invalid token format'});

    try {
        const payload = jwt.verify(token, SECRET_KEY);
        req.user = payload; // attach payload to request
        next();
        
    } catch (err) {
        res.status(401).json({message: 'Invalid or expired token'});
        
    }
}

// Middleware for role-based access

export function authorizeRole(role) {
    return (req, res, next) => {
        if(req.user.role !== role) {
            return res.status(403).json({message: 'Access denied'});
        }
        next();
    };
}