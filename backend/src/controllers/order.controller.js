import mongoose from 'mongoose';

import Order from '../models/order.models.js';
import Product from '../models/products.models.js';
import User from '../models/user.models.js';
import Role from '../models/roles.models.js';

const validId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

const roundMoney = (value) => {
    return Math.round(
        (value + Number.EPSILON) * 100
    ) / 100;
};

export const createOrder = async (req, res) => {
    try {
        const {
            items,
            payment = { method: 'pickup' },
            shipping = {}
        } = req.body;

        if (
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message:
                    'El pedido debe contener productos'
            });
        }

        for (const item of items) {
            if (
                !item.product ||
                !validId(item.product) ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) <= 0
            ) {
                return res.status(400).json({
                    message:
                        'Los productos del pedido son inválidos'
                });
            }
        }

        const productsIds = items.map(
            item => item.product
        );

        const products =
            await Product.find({
                _id: {
                    $in: productsIds
                }
            });

        const productsById = new Map(
            products.map(product => [
                product._id.toString(),
                product
            ])
        );

        const orderItems = [];

        for (const item of items) {
            const product =
                productsById.get(
                    item.product.toString()
                );

            if (!product) {
                return res.status(404).json({
                    message:
                        'Uno de los productos no existe'
                });
            }

            const quantity =
                Number(item.quantity);

            if (product.quantity < quantity) {
                return res.status(400).json({
                    message:
                        `Stock insuficiente para ${product.name}`
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity
            });
        }

        const totalProducts =
            orderItems.reduce(
                (total, item) =>
                    total + item.quantity,
                0
            );

        const subtotal =
            roundMoney(
                orderItems.reduce(
                    (total, item) =>
                        total +
                        item.price *
                        item.quantity,
                    0
                )
            );

        const iva =
            roundMoney(
                subtotal * 0.16
            );

        const total =
            roundMoney(
                subtotal + iva
            );

        for (const item of orderItems) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: {
                        quantity:
                            -item.quantity
                    }
                }
            );
        }

        const order = new Order({
            user: req.user.id,
            items: orderItems,
            totalProducts,
            subtotal,
            iva,
            total,
            payment: {
                method:
                    payment.method || 'pickup',

                cardNumber:
                    payment.method === 'card'
                        ? String(
                              payment.cardNumber ||
                              ''
                          ).slice(-4)
                        : ''
            },
            shipping,
            status: 'received'
        });

        const orderSaved =
            await order.save();

        return res.status(201).json(
            orderSaved
        );

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al crear el pedido'
        });
    }
};

export const getUserOrders =
async (req, res) => {
    try {
        const orders =
            await Order.find({
                user: req.user.id
            })
                .sort({
                    createdAt: -1
                });

        return res.json(orders);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al consultar pedidos'
        });
    }
};

export const getAllOrders =
async (req, res) => {
    try {
        const orders =
            await Order.find()
                .populate(
                    'user',
                    'username email'
                )
                .sort({
                    createdAt: -1
                });

        return res.json(orders);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al consultar pedidos'
        });
    }
};

export const getOrderById =
async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message:
                    'ID de pedido inválido'
            });
        }

        const order =
            await Order.findById(id)
                .populate(
                    'user',
                    'username email role'
                );

        if (!order) {
            return res.status(404).json({
                message:
                    'Pedido no encontrado'
            });
        }

        const user =
            await User.findById(
                req.user.id
            );

        const role =
            user
                ? await Role.findById(
                      user.role
                  )
                : null;

        const isAdmin =
            role?.role ===
            process.env.SETUP_ROLE_ADMIN;

        const isOwner =
            order.user._id.toString() ===
            req.user.id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                message:
                    'No autorizado'
            });
        }

        return res.json(order);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al consultar pedido'
        });
    }
};

export const cancelOrder =
async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message:
                    'ID de pedido inválido'
            });
        }

        const order =
            await Order.findOne({
                _id: id,
                user: req.user.id
            });

        if (!order) {
            return res.status(404).json({
                message:
                    'Pedido no encontrado'
            });
        }

        if (
            order.status === 'delivered'
        ) {
            return res.status(400).json({
                message:
                    'Un pedido entregado no puede cancelarse'
            });
        }

        if (
            order.status === 'cancelled'
        ) {
            return res.status(400).json({
                message:
                    'El pedido ya está cancelado'
            });
        }

        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: {
                        quantity:
                            item.quantity
                    }
                }
            );
        }

        order.status = 'cancelled';

        await order.save();

        return res.json(order);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al cancelar pedido'
        });
    }
};

export const updateOrderStatus =
async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!validId(id)) {
            return res.status(400).json({
                message:
                    'ID de pedido inválido'
            });
        }

        const validStatus = [
            'received',
            'confirmed',
            'cancelled',
            'delivered'
        ];

        if (
            !validStatus.includes(status)
        ) {
            return res.status(400).json({
                message:
                    'Estado de pedido inválido'
            });
        }

        const order =
            await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                message:
                    'Pedido no encontrado'
            });
        }

        if (
            order.status ===
                'cancelled' &&
            status !== 'cancelled'
        ) {
            return res.status(400).json({
                message:
                    'Un pedido cancelado no puede reactivarse'
            });
        }

        if (
            order.status ===
                'delivered' &&
            status === 'cancelled'
        ) {
            return res.status(400).json({
                message:
                    'Un pedido entregado no puede cancelarse'
            });
        }

        if (
            status === 'cancelled' &&
            order.status !== 'cancelled'
        ) {
            for (
                const item of
                order.items
            ) {
                await Product.findByIdAndUpdate(
                    item.product,
                    {
                        $inc: {
                            quantity:
                                item.quantity
                        }
                    }
                );
            }
        }

        order.status = status;

        await order.save();

        return res.json(order);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al actualizar pedido'
        });
    }
};

export const deleteOrder =
async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message:
                    'ID de pedido inválido'
            });
        }

        const order =
            await Order.findByIdAndDelete(
                id
            );

        if (!order) {
            return res.status(404).json({
                message:
                    'Pedido no encontrado'
            });
        }

        return res.json({
            message:
                'Pedido eliminado correctamente'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message:
                'Error al eliminar pedido'
        });
    }
};