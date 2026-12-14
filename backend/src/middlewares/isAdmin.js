import User from '../models/user.models.js';
import Role from '../models/roles.models.js';
import 'dotenv/config';

export const isAdmin = async (req, res, next) => {
    try {
        const userFound =
            await User.findById(req.user.id);

        if (!userFound) {
            return res.status(404).json({
                message: 'No autorizado, usuario no encontrado'
            });
        }

        const roleFound =
            await Role.findById(userFound.role);

        if (!roleFound) {
            return res.status(404).json({
                message: 'No autorizado, rol no encontrado'
            });
        }

        if (
            roleFound.role !==
            process.env.SETUP_ROLE_ADMIN
        ) {
            return res.status(403).json({
                message: 'No autorizado'
            });
        }

        next();

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al validar permisos'
        });
    }
};