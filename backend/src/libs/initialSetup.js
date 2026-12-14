import Role from '../models/roles.models.js';
import User from '../models/user.models.js';

import bcrypt from 'bcryptjs';
import 'dotenv/config';

import { connectDB } from '../db.js';

const initializeSetup = async () => {
    try {
        await connectDB();

        const roleAdmin =
            process.env.SETUP_ROLE_ADMIN || 'admin';

        const roleUser =
            process.env.SETUP_ROLE_USER || 'user';

        let adminRole = await Role.findOne({
            role: roleAdmin
        });

        if (!adminRole) {
            adminRole = await new Role({
                role: roleAdmin
            }).save();

            console.log('Rol admin creado');
        }

        let userRole = await Role.findOne({
            role: roleUser
        });

        if (!userRole) {
            userRole = await new Role({
                role: roleUser
            }).save();

            console.log('Rol user creado');
        }

        const adminUsername =
            process.env.SETUP_ADMIN_USERNAME;

        const adminEmail =
            process.env.SETUP_ADMIN_EMAIL;

        const adminPassword =
            process.env.SETUP_ADMIN_PWD;

        let adminFound = await User.findOne({
            email: adminEmail
        });

        if (!adminFound) {
            const passwordHash =
                await bcrypt.hash(adminPassword, 10);

            adminFound = new User({
                username: adminUsername,
                email: adminEmail,
                password: passwordHash,
                role: adminRole._id
            });

            await adminFound.save();

            console.log('Usuario administrador creado');
        }

        console.log('Roles y administrador inicializados correctamente');

        process.exit(0);

    } catch (error) {
        console.error(error);
        console.log('Error al inicializar roles y administrador');

        process.exit(1);
    }
};

initializeSetup();