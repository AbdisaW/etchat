import express from 'express';

import { login } from '../services/auth.service.js';

const router = express.Router();

router.post('/', (req, res) =>{
    const {email, password } = req.body;
    const result = login(email, password);

    if(!result.success){
        return res.status(401).json({message: result.message });
    }

   res.json({ token: result.token, user: { ...result.user, password: undefined } });
});

export default router;