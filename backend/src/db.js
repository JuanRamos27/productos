import mongoose from 'mongoose';
import 'dotenv/config';

export const connectDB = async () => {
    try {
        const url =
            process.env.MONGODB_URL ||
            'mongodb://127.0.0.1:27017/productos';

        await mongoose.connect(url);

        console.log('Base de datos conectada');
    } catch (error) {
        console.error('Error al conectar a la base de datos');
        console.error(error);
        process.exit(1);
    }
};