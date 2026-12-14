import { Router } from 'express';

import {
    createOrder,
    getUserOrders,
    getAllOrders,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    deleteOrder
} from '../controllers/order.controller.js';

import {
    authRequired
} from '../middlewares/validateToken.js';

import {
    isAdmin
} from '../middlewares/isAdmin.js';

const router = Router();

// Crear pedido - usuario autenticado
router.post(
    '/',
    authRequired,
    createOrder
);

// Pedidos del usuario actual
router.get(
    '/my',
    authRequired,
    getUserOrders
);

// Todos los pedidos - administrador
router.get(
    '/all',
    authRequired,
    isAdmin,
    getAllOrders
);

// Consultar pedido específico
router.get(
    '/:id',
    authRequired,
    getOrderById
);

// Usuario cancela su pedido
router.patch(
    '/:id/cancel',
    authRequired,
    cancelOrder
);

// Administrador cambia estado
router.patch(
    '/:id/status',
    authRequired,
    isAdmin,
    updateOrderStatus
);

// Administrador elimina pedido
router.delete(
    '/:id',
    authRequired,
    isAdmin,
    deleteOrder
);

export default router;