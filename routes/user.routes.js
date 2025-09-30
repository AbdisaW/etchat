import express from 'express';
import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';
import { readUsers, writeUsers } from '../services/db.service.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// --- Create user (Admin can create any user, User can create self)

router.post('/', authenticate, (req, res) => {
    const { name, email, password, role } = req.body;
    const users = readUsers();

    // Normal user can only create self

    if (req.user.role !== 'admin' && role === 'admin') {
        return res.status(403).json({ message: 'Only admin can create admin users' });
    }

    if (users.find(u => u.email === email.toLowerCase())) {
        return res.status(400).json({ message: 'Email already exists' });
    }

    const newUser = {
        id: uuidv4(),
        name,
        email: email.toLowerCase(),
        password,
        role: role || 'user',
        createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: 'User created', user: { ...newUser, password: undefined } });

})

// --Read all users (Admin only)

router.get('/', authenticate, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Only admin can view all users' });
    }

    const users = readUsers().map(u => (
        { ...u, password: undefined }))
    res.json(users);
})

// get current user profile

router.get('/me', authenticate, (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' })
    // const { password, ...rest } = me;
    res.json({ ...user, password: undefined });

})

// update user(self or admin)

// Update user
router.put('/:id', authenticate, (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.id === req.params.id);

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Only admin or the same user can update
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
        return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, password } = req.body;

    user.name = name || user.name;
    user.email = email ? email.toLowerCase() : user.email;
    user.password = password || user.password;

    writeUsers(users);

    res.json({ message: 'User updated', user: { ...user, password: undefined } });
});


// --- Delete user
router.delete('/:id', authenticate, (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Normal users can only delete themselves
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
        return res.status(403).json({ message: 'Access denied' });
    }

    const updatedUsers = users.filter(u => u.id !== req.params.id);
    writeUsers(updatedUsers);

    res.json({ message: 'User deleted successfully' });
});


// --- Search users (Admin only)
router.get('/search', authenticate, authorizeRole('admin'), (req, res) => {
    const { q } = req.query; // e.g. /users/search?q=alice
    const users = readUsers().map(u => ({ ...u, password: undefined }));

    if (!q) {
        return res.status(400).json({ message: 'Please provide a search query ?q=' });
    }

    const results = users.filter(
        u => u.name.toLowerCase().includes(q.toLowerCase()) ||
            u.email.toLowerCase().includes(q.toLowerCase())
    );

    res.json(results);
});


export default router;