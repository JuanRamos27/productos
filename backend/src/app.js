import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import productsRoutes from './routes/products.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'https://productosfrontend-65qb.onrender.com',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            // No lanzamos error.
            // Simplemente no enviamos encabezados CORS.
            return callback(null, false);
        },
        credentials: true
    })
);

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'Backend funcionando correctamente'
    });
});

app.use('/api', authRoutes);
app.use('/api', productsRoutes);
app.use('/api/orders', orderRoutes);

export default app;