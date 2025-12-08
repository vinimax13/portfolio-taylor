'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'ADMIN';
}

interface AuthContextType {
    user: User | null;
    login: (user: User) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const storedData = localStorage.getItem('nitro_user_session');
        if (storedData) {
            try {
                const { user, expiry } = JSON.parse(storedData);

                if (Date.now() > expiry) {
                    // Session expired
                    localStorage.removeItem('nitro_user_session');
                    toast.info("Sua sessão expirou. Por favor, faça login novamente.");
                } else {
                    setUser(user);
                }
            } catch (e) {
                console.error("Failed to parse stored session", e);
                localStorage.removeItem('nitro_user_session');
            }
        }
        setIsLoading(false);
    }, []);

    const login = (userData: User) => {
        setUser(userData);
        // Set session expiry to 8 hours
        const expiry = Date.now() + 8 * 60 * 60 * 1000;
        localStorage.setItem('nitro_user_session', JSON.stringify({ user: userData, expiry }));

        toast.success(`Bem-vindo de volta, ${userData.name}!`);
        if (userData.role === 'ADMIN') {
            router.push('/admin');
        } else {
            router.push('/nitro-repack');
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('nitro_user_session');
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
