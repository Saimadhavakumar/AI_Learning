import { Request, Response } from 'express';
import authService from '../services/auth.service';

export class AuthController {
    async register(req: Request, res: Response): Promise<void> {
        try {
            const result = await authService.register(req.body);
            res.status(201).json({
                message: 'User registered successfully',
                data: result,
            });
        } catch (error: any) {
            if (error.message === 'Email already in use') {
                res.status(409).json({ message: error.message });
            } else if (error.code === 'P1000' || error.message?.includes('Authentication failed')) {
                res.status(500).json({ message: 'Database connection failed: Invalid PostgreSQL password in server/.env' });
            } else {
                res.status(500).json({ message: error.message || 'Internal server error' });
            }
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const result = await authService.login(req.body);
            res.status(200).json({
                message: 'Login successful',
                data: result,
            });
        } catch (error: any) {
            if (error.message === 'Invalid credentials') {
                res.status(401).json({ message: error.message });
            } else if (error.code === 'P1000' || error.message?.includes('Authentication failed')) {
                res.status(500).json({ message: 'Database connection failed: Invalid PostgreSQL password in server/.env' });
            } else {
                res.status(500).json({ message: error.message || 'Internal server error' });
            }
        }
    }

    async getProfile(req: any, res: Response): Promise<void> {
        // Current user is injected by the auth middleware
        res.status(200).json({
            message: 'Profile retrieved successfully',
            data: req.user,
        });
    }
}

export default new AuthController();
