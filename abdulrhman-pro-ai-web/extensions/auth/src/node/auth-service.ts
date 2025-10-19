/**
 * Authentication Service
 * © 2024 Abdulrhman.pro
 */

import { injectable } from '@theia/core/shared/inversify';
import * as jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';

export interface User {
    id: string;
    email: string;
    name: string;
    password?: string;
    provider: 'email' | 'google' | 'github';
    plan: 'free' | 'pro' | 'team' | 'enterprise';
    createdAt: Date;
}

export interface AuthToken {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

@injectable()
export class AuthService {
    
    protected readonly jwtSecret = process.env.JWT_SECRET || 'change-this-secret-key';
    protected readonly jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'change-this-refresh-secret';
    protected readonly tokenExpiry = '1h';
    protected readonly refreshTokenExpiry = '7d';

    // In production, replace with database
    protected users: Map<string, User> = new Map();

    async register(email: string, password: string, name: string): Promise<User> {
        // Check if user exists
        const existingUser = Array.from(this.users.values()).find(u => u.email === email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user: User = {
            id: `user-${Date.now()}`,
            email,
            name,
            password: hashedPassword,
            provider: 'email',
            plan: 'free',
            createdAt: new Date()
        };

        this.users.set(user.id, user);

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async login(email: string, password: string): Promise<AuthToken> {
        // Find user
        const user = Array.from(this.users.values()).find(u => u.email === email);
        if (!user || !user.password) {
            throw new Error('Invalid credentials');
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }

        // Generate tokens
        return this.generateTokens(user);
    }

    async loginWithGoogle(profile: any): Promise<AuthToken> {
        // Find or create user
        let user = Array.from(this.users.values()).find(
            u => u.email === profile.emails[0].value
        );

        if (!user) {
            user = {
                id: `user-${Date.now()}`,
                email: profile.emails[0].value,
                name: profile.displayName,
                provider: 'google',
                plan: 'free',
                createdAt: new Date()
            };
            this.users.set(user.id, user);
        }

        return this.generateTokens(user);
    }

    async loginWithGitHub(profile: any): Promise<AuthToken> {
        // Find or create user
        let user = Array.from(this.users.values()).find(
            u => u.email === profile.emails[0].value
        );

        if (!user) {
            user = {
                id: `user-${Date.now()}`,
                email: profile.emails[0].value,
                name: profile.displayName,
                provider: 'github',
                plan: 'free',
                createdAt: new Date()
            };
            this.users.set(user.id, user);
        }

        return this.generateTokens(user);
    }

    async verifyToken(token: string): Promise<User | null> {
        try {
            const decoded = jwt.verify(token, this.jwtSecret) as any;
            const user = this.users.get(decoded.userId);
            
            if (!user) {
                return null;
            }

            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (error) {
            return null;
        }
    }

    async refreshAccessToken(refreshToken: string): Promise<AuthToken> {
        try {
            const decoded = jwt.verify(refreshToken, this.jwtRefreshSecret) as any;
            const user = this.users.get(decoded.userId);
            
            if (!user) {
                throw new Error('Invalid refresh token');
            }

            return this.generateTokens(user);
        } catch (error) {
            throw new Error('Invalid refresh token');
        }
    }

    protected generateTokens(user: User): AuthToken {
        const accessToken = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                plan: user.plan
            },
            this.jwtSecret,
            { expiresIn: this.tokenExpiry }
        );

        const refreshToken = jwt.sign(
            { userId: user.id },
            this.jwtRefreshSecret,
            { expiresIn: this.refreshTokenExpiry }
        );

        return {
            accessToken,
            refreshToken,
            expiresIn: 3600 // 1 hour in seconds
        };
    }

    async getUserById(userId: string): Promise<User | null> {
        const user = this.users.get(userId);
        if (!user) {
            return null;
        }

        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
        const user = this.users.get(userId);
        if (!user) {
            return null;
        }

        // Update user
        const updatedUser = { ...user, ...updates };
        this.users.set(userId, updatedUser);

        const { password: _, ...userWithoutPassword } = updatedUser;
        return userWithoutPassword;
    }

    async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<boolean> {
        const user = this.users.get(userId);
        if (!user || !user.password) {
            return false;
        }

        // Verify old password
        const isValid = await bcrypt.compare(oldPassword, user.password);
        if (!isValid) {
            return false;
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        this.users.set(userId, user);

        return true;
    }

    async deleteUser(userId: string): Promise<boolean> {
        return this.users.delete(userId);
    }
}
