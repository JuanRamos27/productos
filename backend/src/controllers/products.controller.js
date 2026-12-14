import mongoose from 'mongoose';
import Product from '../models/products.models.js';

const validId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

export const getProducts = async (req, res) => {
    try {
        const products = await Product.find({
            user: req.user.id
        }).populate('user', 'username email');

        return res.json(products);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al consultar productos'
        });
    }
};

export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find()
            .populate('user', 'username');

        return res.json(products);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al consultar el catálogo'
        });
    }
};

export const getProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message: 'ID de producto inválido'
            });
        }

        const product = await Product.findOne({
            _id: id,
            user: req.user.id
        }).populate('user', 'username email');

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado'
            });
        }

        return res.json(product);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al consultar producto'
        });
    }
};

export const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            quantity,
            image
        } = req.body;

        if (
            !name ||
            !description ||
            price === undefined ||
            quantity === undefined
        ) {
            return res.status(400).json({
                message: 'Todos los campos obligatorios deben completarse'
            });
        }

        if (
            Number(price) < 0 ||
            Number(quantity) < 0
        ) {
            return res.status(400).json({
                message: 'Precio y cantidad no pueden ser negativos'
            });
        }

        const newProduct = new Product({
            name,
            description,
            price: Number(price),
            quantity: Number(quantity),
            image: image || '',
            user: req.user.id
        });

        const productSaved =
            await newProduct.save();

        return res.status(201).json(
            productSaved
        );

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al crear producto'
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message: 'ID de producto inválido'
            });
        }

        const {
            name,
            description,
            price,
            quantity,
            image
        } = req.body;

        const updateData = {};

        if (name !== undefined)
            updateData.name = name;

        if (description !== undefined)
            updateData.description = description;

        if (price !== undefined) {
            if (Number(price) < 0) {
                return res.status(400).json({
                    message: 'El precio no puede ser negativo'
                });
            }

            updateData.price = Number(price);
        }

        if (quantity !== undefined) {
            if (Number(quantity) < 0) {
                return res.status(400).json({
                    message: 'La cantidad no puede ser negativa'
                });
            }

            updateData.quantity = Number(quantity);
        }

        if (image !== undefined)
            updateData.image = image;

        const product = await Product.findOneAndUpdate(
            {
                _id: id,
                user: req.user.id
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado'
            });
        }

        return res.json(product);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al actualizar producto'
        });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                message: 'ID de producto inválido'
            });
        }

        const product = await Product.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado'
            });
        }

        return res.json({
            message: 'Producto eliminado correctamente'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al eliminar producto'
        });
    }
};