import express from 'express';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

const app = express();
app.use(express.json());

// Mount routes
app.use('/login', authRoutes);  // now /login works
app.use('/users', userRoutes);  // for user CRUD

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
