import jwt from 'jsonwebtoken';
import { readUsers } from './db.service.js';

// Secret key for JWT

const SECRET_KEY = 'mysecretkey';

export function login(email, password) {
    const users = readUsers();

    // Find user by email
    const user = users.find(u => u.email === email.toLowerCase());

    // check if user exists and password mataches
    if(!user || user.password !== password){
        return { success: false, message: 'Invalid email or password' };
    }

    // Generate JWT token

    const token = jwt.sign(
        {id: user.id, role: user.role}, //payload
        SECRET_KEY,
        {expiresIn: '30min'} // token vailid for 1 hour

    );

    return { success: true, token, user };
}

export function verifyToken(token){
    try {
        return jwt.verify(token, SECRET_KEY);
        
    } catch (error) {
        throw new Error('Invalid or expired token');  
    }

}