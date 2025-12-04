
export interface Product {
    id: string;
    name: string;
    price: number;
    image: string;
    images?: string[];
    category: string;
    subCategory: string;
    brand: string;
    sizes?: string[];
    colors?: string[];
    description?: string;
    isAvailable?: boolean;
}

export interface Order {
    id: number;
    customer: string;
    date: string;
    total: number;
    status: string;
    items: number;
    itemsList: Product[];
    address?: string;
}

export interface Expense {
    id: number;
    name: string;
    amount: number;
    category: string;
    date: string;
}

export const INITIAL_PRODUCTS: Product[] = [
    {
        id: "1",
        name: "OVERSIZED HOODIE // CHAOS",
        price: 289.90,
        image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800",
        category: "Apparel",
        subCategory: "Hoodies",
        brand: "Nitro",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "Grey"]
    },
    {
        id: "2",
        name: "TECH CARGO PANT V2",
        price: 349.90,
        image: "https://images.unsplash.com/photo-1552160753-117159d7419f?auto=format&fit=crop&q=80&w=800",
        category: "Apparel",
        subCategory: "Bottoms",
        brand: "Nitro",
        sizes: ["30", "32", "34", "36"],
        colors: ["Black", "Olive"]
    },
    {
        id: "3",
        name: "GRAFFITI TEE // WHITE",
        price: 149.90,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800",
        category: "Apparel",
        subCategory: "T-Shirts",
        brand: "Nitro",
        sizes: ["S", "M", "L", "XL"],
        colors: ["White"]
    },
    {
        id: "4",
        name: "NITRO VEST // BLACK",
        price: 499.90,
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800",
        category: "Apparel",
        subCategory: "Outerwear",
        brand: "Nitro",
        sizes: ["M", "L"],
        colors: ["Black"]
    },
    {
        id: "5",
        name: "URBAN RUNNER // GREY",
        price: 699.90,
        image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=800",
        category: "Sneakers",
        subCategory: "Low Top",
        brand: "Adidas",
        sizes: ["39", "40", "41", "42"],
        colors: ["Grey"]
    },
    {
        id: "6",
        name: "RETRO BASKET // HIGH",
        price: 899.90,
        image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800",
        category: "Sneakers",
        subCategory: "High Top",
        brand: "Nike",
        sizes: ["40", "41", "42", "43"],
        colors: ["White/Red"]
    },
    {
        id: "7",
        name: "TACTICAL BAG",
        price: 199.90,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800",
        category: "Accessories",
        subCategory: "Bags",
        brand: "Nitro",
        sizes: ["One Size"],
        colors: ["Black"]
    }
];

export const INITIAL_MODEL_IMAGES = [
    {
        src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1964&auto=format&fit=crop",
        title: "Neon Nights",
        description: "Tokyo, Japan"
    },
    {
        src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1887&auto=format&fit=crop",
        title: "Urban Decay",
        description: "Brooklyn, NY"
    },
    {
        src: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop",
        title: "Fashion Week",
        description: "Paris, France"
    },
    {
        src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop",
        title: "Studio Session",
        description: "London, UK"
    },
    {
        src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1887&auto=format&fit=crop",
        title: "Street Style",
        description: "Berlin, Germany"
    },
    {
        src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=1964&auto=format&fit=crop",
        title: "Golden Hour",
        description: "Los Angeles, CA"
    }
];

export const INITIAL_ORDERS: Order[] = [
    {
        id: 1023,
        customer: "João Silva",
        date: "2025-11-20",
        total: 639.80,
        status: "Enviado",
        items: 2,
        itemsList: [INITIAL_PRODUCTS[0], INITIAL_PRODUCTS[1]],
        address: "Rua das Flores, 123 - São Paulo, SP"
    },
    {
        id: 1024,
        customer: "Maria Costa",
        date: "2025-11-21",
        total: 289.90,
        status: "Pendente",
        items: 1,
        itemsList: [INITIAL_PRODUCTS[0]],
        address: "Av. Paulista, 1000 - Apt 45 - São Paulo, SP"
    },
    {
        id: 1025,
        customer: "Pedro Santos",
        date: "2025-11-21",
        total: 1299.00,
        status: "Processando",
        items: 4,
        itemsList: [INITIAL_PRODUCTS[4], INITIAL_PRODUCTS[5]],
        address: "Rua Augusta, 500 - São Paulo, SP"
    },
];

export const INITIAL_EXPENSES: Expense[] = [
    { id: 1, name: "Fornecedor Tecidos", amount: 2500.00, category: "Matéria Prima", date: "2025-11-01" },
    { id: 2, name: "Marketing Facebook Ads", amount: 800.00, category: "Marketing", date: "2025-11-05" },
    { id: 3, name: "Fotógrafo Drop 07", amount: 1200.00, category: "Serviços", date: "2025-11-10" },
];

export const HERO_BG = "https://images.unsplash.com/photo-1506152983158-b4a74a01c721?auto=format&fit=crop&q=80&w=1920";
export const FLASH_SALE_END_DATE = new Date("2025-12-31T23:59:59");

// --- UTILS ---
export const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
