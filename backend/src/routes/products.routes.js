import { Router } from 'express';

import {
    getProducts,
    getAllProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
} from '../controllers/products.controller.js';

import {
    authRequired
} from '../middlewares/validateToken.js';

import {
    isAdmin
} from '../middlewares/isAdmin.js';

const router = Router();

// Ruta pública para catálogo
router.get(
    '/products/getallproducts',
    getAllProducts
);

// CRUD administrativo
router.get(
    '/products',
    authRequired,
    isAdmin,
    getProducts
);

router.get(
    '/products/:id',
    authRequired,
    isAdmin,
    getProduct
);

router.post(
    '/products',
    authRequired,
    isAdmin,
    createProduct
);

router.put(
    '/products/:id',
    authRequired,
    isAdmin,
    updateProduct
);

router.delete(
    '/products/:id',
    authRequired,
    isAdmin,
    deleteProduct
);

export default router;