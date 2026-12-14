import User from '../models/user.models.js';
import Role from '../models/roles.models.js';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

import { createAccessToken } from '../libs/jwt.js';
import { TOKEN_SECRET } from '../config.js';

const cookieOptions = () => {
    const isLocal =
        process.env.ENVIRONMENT === 'local';

    if (isLocal) {
        return {
            httpOnly: true,
            sameSite: 'lax',
            secure: false
        };
    }

    return {
        httpOnly: true,
        sameSite: 'none',
        secure: true
    };
};

export const register = async (req, res) => {
    const {
        username,
        email,
        password
    } = req.body;

    try {
        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'Todos los campos son obligatorios'
            });
        }

        const userFound =
            await User.findOne({ email });

        if (userFound) {
            return res.status(400).json({
                message: 'El correo ya está registrado'
            });
        }

        const passwordHash =
            await bcrypt.hash(password, 10);

        const userRole =
            await Role.findOne({
                role: process.env.SETUP_ROLE_USER
            });

        if (!userRole) {
            return res.status(500).json({
                message: 'El rol de usuario no está definido'
            });
        }

        const newUser = new User({
            username,
            email,
            password: passwordHash,
            role: userRole._id
        });

        const userSaved =
            await newUser.save();

        const token =
            await createAccessToken({
                id: userSaved._id
            });

        res.cookie(
            'token',
            token,
            cookieOptions()
        );

        return res.status(201).json({
            id: userSaved._id,
            username: userSaved.username,
            email: userSaved.email,
            role: userRole.role,
            isAdmin: false
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al registrar usuario'
        });
    }
};

export const login = async (req, res) => {
    const {
        email,
        password
    } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email y contraseña son obligatorios'
            });
        }

        const userFound =
            await User.findOne({ email });

        if (!userFound) {
            return res.status(400).json({
                message: 'Usuario no encontrado'
            });
        }

        const isMatch =
            await bcrypt.compare(
                password,
                userFound.password
            );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Password no coincide'
            });
        }

        const roleFound =
            await Role.findById(
                userFound.role
            );

        if (!roleFound) {
            return res.status(500).json({
                message: 'El rol del usuario no está definido'
            });
        }

        const isAdmin =
            roleFound.role ===
            process.env.SETUP_ROLE_ADMIN;

        const token =
            await createAccessToken({
                id: userFound._id
            });

        res.cookie(
            'token',
            token,
            cookieOptions()
        );

        return res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            role: roleFound.role,
            isAdmin
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al iniciar sesión'
        });
    }
};

export const profile = async (req, res) => {
    try {
        const userFound =
            await User.findById(req.user.id);

        if (!userFound) {
            return res.status(404).json({
                message: 'Usuario no encontrado'
            });
        }

        const roleFound =
            await Role.findById(
                userFound.role
            );

        if (!roleFound) {
            return res.status(404).json({
                message: 'Rol no encontrado'
            });
        }

        return res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            role: roleFound.role,
            isAdmin:
                roleFound.role ===
                process.env.SETUP_ROLE_ADMIN
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Error al obtener perfil'
        });
    }
};

export const verifyToken = async (req, res) => {
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).json({
            message: 'No autorizado'
        });
    }

    try {
        const decoded =
            jwt.verify(
                token,
                TOKEN_SECRET
            );

        const userFound =
            await User.findById(
                decoded.id
            );

        if (!userFound) {
            return res.status(401).json({
                message: 'Usuario no encontrado'
            });
        }

        const roleFound =
            await Role.findById(
                userFound.role
            );

        if (!roleFound) {
            return res.status(401).json({
                message: 'Rol no encontrado'
            });
        }

        return res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            role: roleFound.role,
            isAdmin:
                roleFound.role ===
                process.env.SETUP_ROLE_ADMIN
        });

    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido'
        });
    }
};

export const logout = (req, res) => {
    res.cookie(
        'token',
        '',
        {
            ...cookieOptions(),
            expires: new Date(0)
        }
    );

    return res.sendStatus(200);
};