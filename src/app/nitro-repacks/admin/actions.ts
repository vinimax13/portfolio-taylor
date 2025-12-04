"use server";

import { prisma } from "@/lib/prisma";
import { startOfMonth, subMonths, startOfDay, subDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";

export async function getDashboardStats(): Promise<Array<{
    label: string;
    value: string;
    delta: string;
    trend: "up" | "down";
    color: string;
    iconName: string;
}>> {
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));

    // Revenue from orders
    const currentMonthRevenue = await prisma.order.aggregate({
        _sum: { total: true },
        where: {
            createdAt: { gte: currentMonthStart },
            status: { not: "CANCELLED" },
        },
    });

    const lastMonthRevenue = await prisma.order.aggregate({
        _sum: { total: true },
        where: {
            createdAt: { gte: lastMonthStart, lt: currentMonthStart },
            status: { not: "CANCELLED" },
        },
    });

    const revenue = currentMonthRevenue._sum.total || 0;
    const lastRevenue = lastMonthRevenue._sum.total || 0;
    const revenueDelta = lastRevenue === 0 ? 100 : ((revenue - lastRevenue) / lastRevenue) * 100;

    // Orders
    const currentMonthOrders = await prisma.order.count({
        where: { createdAt: { gte: currentMonthStart } },
    });
    const lastMonthOrders = await prisma.order.count({
        where: { createdAt: { gte: lastMonthStart, lt: currentMonthStart } },
    });
    const ordersDelta = lastMonthOrders === 0 ? 100 : ((currentMonthOrders - lastMonthOrders) / lastMonthOrders) * 100;

    // Average Ticket
    const avgTicket = currentMonthOrders === 0 ? 0 : revenue / currentMonthOrders;
    const lastAvgTicket = lastMonthOrders === 0 ? 0 : lastRevenue / lastMonthOrders;
    const ticketDelta = lastAvgTicket === 0 ? 100 : ((avgTicket - lastAvgTicket) / lastAvgTicket) * 100;

    // Users (instead of customers)
    const currentMonthUsers = await prisma.user.count({
        where: { createdAt: { gte: currentMonthStart } },
    });
    const lastMonthUsers = await prisma.user.count({
        where: { createdAt: { gte: lastMonthStart, lt: currentMonthStart } },
    });
    const usersDelta = lastMonthUsers === 0 ? 100 : ((currentMonthUsers - lastMonthUsers) / lastMonthUsers) * 100;

    return [
        {
            label: "Faturamento Total",
            value: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(revenue),
            delta: `${revenueDelta > 0 ? "+" : ""}${revenueDelta.toFixed(0)}%`,
            trend: (revenueDelta >= 0 ? "up" : "down") as "up" | "down",
            color: "text-emerald-600",
            iconName: "DollarSign",
        },
        {
            label: "Pedidos",
            value: currentMonthOrders.toString(),
            delta: `${ordersDelta > 0 ? "+" : ""}${ordersDelta.toFixed(0)}%`,
            trend: (ordersDelta >= 0 ? "up" : "down") as "up" | "down",
            color: "text-blue-600",
            iconName: "ShoppingBag",
        },
        {
            label: "Ticket Médio",
            value: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(avgTicket),
            delta: `${ticketDelta > 0 ? "+" : ""}${ticketDelta.toFixed(0)}%`,
            trend: (ticketDelta >= 0 ? "up" : "down") as "up" | "down",
            color: "text-purple-600",
            iconName: "TrendingUp",
        },
        {
            label: "Novos Usuários",
            value: currentMonthUsers.toString(),
            delta: `${usersDelta > 0 ? "+" : ""}${usersDelta.toFixed(0)}%`,
            trend: (usersDelta >= 0 ? "up" : "down") as "up" | "down",
            color: "text-orange-600",
            iconName: "Users",
        },
    ];
}

export async function getRevenueChartData() {
    const days = Array.from({ length: 7 }, (_, i) => {
        const d = subDays(new Date(), 6 - i);
        return {
            date: d,
            name: format(d, "EEE", { locale: ptBR }),
            value: 0,
        };
    });

    const startDate = startOfDay(subDays(new Date(), 6));

    const orders = await prisma.order.findMany({
        where: {
            createdAt: { gte: startDate },
            status: { not: "CANCELLED" },
        },
        select: {
            createdAt: true,
            total: true,
        },
    });

    orders.forEach((order: { createdAt: Date; total: number }) => {
        const dayName = format(order.createdAt, "EEE", { locale: ptBR });
        const day = days.find((d) => d.name === dayName);
        if (day) {
            day.value += order.total;
        }
    });

    return days.map(({ name, value }) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
}

export async function getRecentOrders() {
    const orders = await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
            user: true,
        },
    });

    return orders.map((order) => ({
        id: `#${order.id.slice(-4)}`,
        customer: order.user.name || order.user.email,
        total: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(order.total),
        status: order.status === "PENDING" ? "Processando" : order.status === "DELIVERED" ? "Enviado" : order.status === "CANCELLED" ? "Cancelado" : "Pago",
        date: format(order.createdAt, "dd/MM HH:mm"),
        color:
            order.status === "DELIVERED"
                ? "bg-blue-100 text-blue-800"
                : order.status === "PENDING"
                    ? "bg-amber-100 text-amber-800"
                    : order.status === "CANCELLED"
                        ? "bg-red-100 text-red-800"
                        : "bg-emerald-100 text-emerald-800",
    }));
}

export async function getStockAlerts() {
    const products = await prisma.product.findMany({
        where: {
            stock: {
                lte: 5,
            },
            isAvailable: true,
        },
        take: 5,
        select: {
            name: true,
            stock: true,
            image: true,
        },
    });

    return products.map((p) => ({
        name: p.name,
        stock: p.stock,
        image: p.image || "/placeholder.png",
        sku: "N/A",
    }));
}

export async function getProducts() {
    const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
    });

    return products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        sku: "N/A",
        stock: p.stock,
        status: p.isAvailable ? (p.stock > 0 ? "Ativo" : "Esgotado") : "Pausado",
        image: p.image || "/placeholder.png",
        category: p.category,
        rating: 5.0,
    }));
}

export async function getOrders(status?: string) {
    const where: { status?: "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED" } = {};
    if (status && status !== "all") {
        where.status = status.toUpperCase() as "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";
    }

    const orders = await prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
            items: {
                include: {
                    product: true,
                },
            },
            user: true,
        },
    });

    return orders.map((order) => ({
        id: order.id,
        stripeSessionId: "N/A",
        customerName: order.user.name || "N/A",
        customerEmail: order.user.email,
        status: order.status,
        paymentStatus: order.status === "PAID" ? "PAID" : "PENDING",
        total: order.total,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
            id: item.id,
            name: item.product.name,
            description: item.product.description,
            quantity: item.quantity,
            price: item.price,
            image: item.product.image,
        })),
    }));
}

export async function createProduct(data: {
    name: string;
    description?: string;
    price: number;
    category?: string;
    image?: string;
}) {
    try {
        const product = await prisma.product.create({
            data: {
                name: data.name,
                description: data.description || "",
                price: data.price,
                category: data.category || "Geral",
                brand: "N/A",
                image: data.image || "/placeholder.png",
            },
        });

        return { ok: true, product };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("Error creating product:", error);
        return { ok: false, error: message };
    }
}

export async function getStoreConfig() {
    // Return mock config since storeConfig doesn't exist in schema
    return {
        heroTitle: "Bem-vindo",
        heroSubtitle: "Confira nossas ofertas",
        heroCtaText: "Ver Produtos",
        heroCtaLink: "/products",
    };
}

export async function updateStoreConfig(_data: unknown) {
    // No-op since storeConfig doesn't exist in schema
    return { ok: true, config: null };
}
