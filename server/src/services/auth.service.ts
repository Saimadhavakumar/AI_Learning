import prisma from '../utils/prisma';
import { hashPassword, comparePasswords } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import { RegisterDTO, LoginDTO, AuthResponse } from '../interfaces/auth.interface';

export class AuthService {
    async register(data: RegisterDTO): Promise<AuthResponse> {
        const existingUser = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new Error('Email already in use');
        }

        const hashedPassword = await hashPassword(data.password);

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role || 'STUDENT',
                collegeId: data.collegeId,
            },
        });

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            token,
        };
    }

    async login(data: LoginDTO): Promise<AuthResponse> {
        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isValidPassword = await comparePasswords(data.password, user.password);

        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            token,
        };
    }
}

export default new AuthService();
