import app from './app.js';
import { connectDB } from './db.js';

await connectDB();

const PORT = process.env.PORT || 4000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});