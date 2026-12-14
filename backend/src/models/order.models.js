import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },

        name: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    },
    {
        _id: false
    }
);

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        items: {
            type: [orderItemSchema],
            required: true
        },

        totalProducts: {
            type: Number,
            required: true
        },

        subtotal: {
            type: Number,
            required: true
        },

        iva: {
            type: Number,
            required: true
        },

        total: {
            type: Number,
            required: true
        },

        payment: {
            method: {
                type: String,
                enum: ['pickup', 'card'],
                default: 'pickup'
            },

            cardNumber: {
                type: String,
                default: ''
            }
        },

        shipping: {
            name: {
                type: String,
                default: ''
            },

            address: {
                type: String,
                default: ''
            },

            phone: {
                type: String,
                default: ''
            }
        },

        status: {
            type: String,
            enum: [
                'received',
                'confirmed',
                'cancelled',
                'delivered'
            ],
            default: 'received'
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model(
    'Order',
    orderSchema
);