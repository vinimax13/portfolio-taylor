'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';

interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'ADMIN';
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    // Check for existing session on mount
    useEffect(() => {
        const checkAuth = async () => {
            try {
                // Try to refresh the token to get a valid access token and user info
                // We'll create a dedicated /me endpoint or just use refresh to get the user
                // For now, let's use the refresh endpoint which returns a new access token
                // But we need to decode it to get user info, or have a /me endpoint.
                // Let's assume refresh returns the token, and we can decode it or fetch /me.

                // Actually, let's just try to hit a protected route or a specific /auth/me route
                // But since we don't have /auth/me yet, let's use the refresh token flow.
                // If refresh succeeds, we have a valid session.

                // Wait, the refresh endpoint returns { accessToken }. 
                // We need to decode it to get the user.
                // Let's add a simple function to decode JWT client-side for display purposes
                // OR better, let's make a /api/auth/me endpoint.

                // For simplicity in this step, let's try to refresh.
                const { data } = await api.post('/api/auth/refresh');
                const accessToken = data.accessToken;

                // Decode token payload (simple base64 decode)
                const payload = JSON.parse(atob(accessToken.split('.')[1]));

                setUser({
                    id: payload.userId,
                    email: payload.email,
                    name: payload.name || 'User', // Token might not have name, maybe need to fetch
                    role: payload.role
                });

                // Set default header
                api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

            } catch (error) {
                // No session or expired
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const { data } = await api.post('/api/auth/login', { email, password });

            const { accessToken, user } = data;

            setUser(user);
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

            toast.success(`Bem-vindo de volta, ${user.name}!`);

            if (user.role === 'ADMIN') {
                router.push('/admin');
            } else {
                router.push('/nitro-repack');
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.error || "Falha no login");
            throw error;
        }
    };

    const logout = async () => {
        try {
            await api.post('/api/auth/logout');
        } catch (error) {
            console.error("Logout error", error);
        }

        setUser(null);
        delete api.defaults.headers.common['Authorization'];
        toast.info("Você saiu da sua conta.");
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
