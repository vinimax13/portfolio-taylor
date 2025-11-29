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

    // Revenue
    const currentMonthRevenue = await prisma.order.aggregate({
        _sum: { total: true },
        where: {
            createdAt: { gte: currentMonthStart },
            status: { not: "CANCELLED" },
            paymentStatus: "PAID",
        },
    });

    const lastMonthRevenue = await prisma.order.aggregate({
        _sum: { total: true },
        where: {
            createdAt: { gte: lastMonthStart, lt: currentMonthStart },
            status: { not: "CANCELLED" },
            paymentStatus: "PAID",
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

    // New Customers
    const currentMonthCustomers = await prisma.customer.count({
        where: { createdAt: { gte: currentMonthStart } },
    });
    const lastMonthCustomers = await prisma.customer.count({
        where: { createdAt: { gte: lastMonthStart, lt: currentMonthStart } },
    });
    const customersDelta = lastMonthCustomers === 0 ? 100 : ((currentMonthCustomers - lastMonthCustomers) / lastMonthCustomers) * 100;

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
            label: "Novos Clientes",
            value: currentMonthCustomers.toString(),
            delta: `${customersDelta > 0 ? "+" : ""}${customersDelta.toFixed(0)}%`,
            trend: (customersDelta >= 0 ? "up" : "down") as "up" | "down",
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
            paymentStatus: "PAID",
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
        select: {
            id: true,
            customerName: true,
            total: true,
            status: true,
            createdAt: true,
        },
    });

    return orders.map((order: any) => ({
        id: `#${order.id.slice(-4)}`,
        customer: order.customerName,
        total: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(order.total),
        status: order.status === "PENDING" ? "Processando" : order.status === "COMPLETED" ? "Enviado" : order.status === "CANCELLED" ? "Cancelado" : "Pago",
        date: format(order.createdAt, "dd/MM HH:mm"),
        color:
            order.status === "COMPLETED"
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
            stockQuantity: {
                lte: 5, // Hardcoded threshold for now, or use lowStockAlert field
            },
            active: true,
        },
        take: 5,
        select: {
            name: true,
            sku: true,
            stockQuantity: true,
            images: {
                take: 1,
                orderBy: { sortOrder: "asc" },
            },
        },
    });

    return products.map((p: any) => ({
        name: p.name,
        stock: p.stockQuantity,
        image: p.images[0]?.url || "/placeholder.png",
        sku: p.sku || "N/A",
    }));
}

export async function getProducts() {
    const products = await prisma.product.findMany({
        include: {
            category: true,
            variants: true,
            images: {
                orderBy: { sortOrder: "asc" },
                take: 1,
            },
        },
        orderBy: { createdAt: "desc" },
    });

    return products.map((p: any) => {
        const variantStock = p.variants.reduce((acc: number, v: any) => acc + v.stockQuantity, 0) + p.stockQuantity;
        return {
            id: p.id,
            name: p.name,
            price: p.basePrice,
            sku: p.sku || p.variants[0]?.sku || "N/A",
            stock: variantStock,
            status: p.active ? (variantStock > 0 ? "Ativo" : "Esgotado") : "Pausado",
            image: p.images[0]?.url || "/placeholder.png",
            category: p.category.name,
            rating: 5.0, // Placeholder
        };
    });
}

export async function getOrders(status?: string) {
    const where: any = {};
    if (status && status !== "all") {
        where.status = status.toUpperCase();
    }

    const orders = await prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
            items: true,
        },
    });

    return orders.map((order: any) => ({
        id: order.id,
        stripeSessionId: order.stripeSessionId || "N/A",
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        status: order.status,
        paymentStatus: order.paymentStatus,
        total: order.total,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            quantity: item.quantity,
            price: item.price,
            image: item.image,
        })),
    }));
}

export async function createProduct(data: any) {
    try {
        // 1. Find or create category
        let categoryId = data.category?.id;
        if (!categoryId && data.category) {
            // Try to find by name if passed as string or object with name
            const catName = typeof data.category === 'string' ? data.category : data.category.name || data.category;
            const category = await prisma.category.upsert({
                where: { name: catName },
                update: {},
                create: { name: catName, slug: catName.toLowerCase().replace(/\s+/g, '-') },
            });
            categoryId = category.id;
        }

        // 2. Create Product
        const product = await prisma.product.create({
            data: {
                name: data.name,
                slug: data.name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substring(7),
                description: data.description || "",
                basePrice: data.price,
                salePrice: data.discountedPrice,
                sku: data.variants?.[0]?.sku, // Use first variant SKU as main SKU if available
                stockQuantity: data.variants?.reduce((acc: number, v: any) => acc + (v.stock || 0), 0) || 0,
                categoryId: categoryId,
                tags: data.tag ? JSON.stringify([data.tag]) : undefined,
                variants: {
                    create: data.variants?.map((v: any) => ({
                        sku: v.sku,
                        size: v.size,
                        color: v.color,
                        stockQuantity: v.stock,
                        priceAdjustment: (v.priceOverride || data.price) - data.price,
                        name: `${data.name} - ${v.size || ""} ${v.color || ""}`.trim(),
                    })),
                },
                images: {
                    create: data.images?.map((img: any, index: number) => ({
                        url: img.data, // Using data URI for now
                        sortOrder: index,
                        isPrimary: index === 0,
                    })),
                },
            },
            include: {
                variants: true,
                images: true,
                category: true,
            },
        });

        return { ok: true, product };
    } catch (error: any) {
        console.error("Error creating product:", error);
        return { ok: false, error: error.message };
    }
}

export async function getStoreConfig() {
    const config = await prisma.storeConfig.findUnique({
        where: { key: "main_store" },
    });
    return config;
}

export async function updateStoreConfig(data: any) {
    try {
        const config = await prisma.storeConfig.upsert({
            where: { key: "main_store" },
            update: {
                heroTitle: data.heroTitle,
                heroSubtitle: data.heroSubtitle,
                heroCtaText: data.heroCtaText,
                heroCtaLink: data.heroCtaLink,
                heroImage: data.heroImage,
                flashSaleTitle: data.flashSaleTitle,
                flashSaleSubtitle: data.flashSaleSubtitle,
                flashSaleEndTime: data.flashSaleEndTime ? new Date(data.flashSaleEndTime) : null,
                flashSaleImage: data.flashSaleImage,
                flashSaleProductLink: data.flashSaleProductLink,
                loginImage: data.loginImage,
                registerImage: data.registerImage,
            },
            create: {
                key: "main_store",
                heroTitle: data.heroTitle,
                heroSubtitle: data.heroSubtitle,
                heroCtaText: data.heroCtaText,
                heroCtaLink: data.heroCtaLink,
                heroImage: data.heroImage,
                flashSaleTitle: data.flashSaleTitle,
                flashSaleSubtitle: data.flashSaleSubtitle,
                flashSaleEndTime: data.flashSaleEndTime ? new Date(data.flashSaleEndTime) : null,
                flashSaleImage: data.flashSaleImage,
                flashSaleProductLink: data.flashSaleProductLink,
                loginImage: data.loginImage,
                registerImage: data.registerImage,
            },
        });
        return { ok: true, config };
    } catch (error: any) {
        console.error("Error updating store config:", error);
        return { ok: false, error: error.message };
    }
}
