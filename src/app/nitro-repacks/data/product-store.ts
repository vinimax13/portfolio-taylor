import { promises as fs } from "fs";
import path from "path";
import type { Product, ProductImageUpload, ProductInput } from "../types";

const DATA_DIR = path.join(process.cwd(), "src", "data", "nitro-repacks");
const DATA_FILE = path.join(DATA_DIR, "products.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "nitro-repacks");

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function ensureUploadDir(subDir?: string) {
  const dir = subDir ? path.join(UPLOAD_DIR, subDir) : UPLOAD_DIR;
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function readProducts(): Promise<Product[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeProducts(products: Product[]) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2), "utf8");
}

export async function getProductById(id: string) {
  const products = await readProducts();
  return products.find((p) => p.id === id) ?? null;
}

type ParsedImage = {
  buffer: Buffer;
  extension: string;
};

function parseImageData(image: ProductImageUpload): ParsedImage {
  const safeFallback = ".png";
  const dataUrlMatch = image.data.match(/^data:(?<mime>[^;]+);base64,(?<data>.+)$/);
  const base64String = dataUrlMatch?.groups?.data ?? image.data;
  const mime = dataUrlMatch?.groups?.mime ?? image.type ?? "";
  const extension = determineExtension(image.name, mime) ?? safeFallback;
  return {
    buffer: Buffer.from(base64String, "base64"),
    extension,
  };
}

function determineExtension(name?: string, mime?: string | null) {
  if (name && /\.[a-zA-Z0-9]+$/.test(name)) {
    return name.slice(name.lastIndexOf("."));
  }
  if (!mime) return null;
  if (mime === "image/jpeg") return ".jpg";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (mime === "image/gif") return ".gif";
  return null;
}

function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-");
}

function nextId(base: string, existing: Product[]) {
  if (!existing.some((p) => p.id === base)) {
    return base;
  }
  let counter = 2;
  let candidate = `${base}-${counter}`;
  while (existing.some((p) => p.id === candidate)) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

function normalizeVariants(input?: ProductInput["variants"]) {
  if (!input?.length) return undefined;
  return input
    .map((variant, index) => {
      const sku = variant.sku?.trim();
      const baseSku = sku && sku.length > 0 ? sku : `SKU-${index + 1}`;
      return {
        ...variant,
        sku: baseSku,
        stock: Number.isFinite(variant.stock) ? variant.stock : 0,
      };
    })
    .filter((variant) => variant.sku);
}

export async function addProduct(input: ProductInput): Promise<Product> {
  if (!input.name?.trim()) {
    throw new Error("Nome do produto é obrigatório");
  }
  if (!Number.isFinite(input.price)) {
    throw new Error("Informe o preço base do produto");
  }
  if (!input.images?.length) {
    throw new Error("Envie pelo menos uma imagem");
  }

  const products = await readProducts();
  const baseId = slugify(input.name.trim());
  const id = nextId(baseId.length > 0 ? baseId : `produto-${Date.now()}`, products);
  const timestamp = new Date().toISOString();

  await ensureUploadDir();
  await ensureUploadDir(id);
  const imagePaths: string[] = [];

  for (let index = 0; index < input.images.length; index += 1) {
    const image = input.images[index];
    const parsed = parseImageData(image);
    const parsedName = path.parse(image.name ?? `imagem-${index + 1}`);
    const safeBase = sanitizeFilename(parsedName.name || `imagem-${index + 1}`).slice(0, 40) || id;
    const fileName = `${id}-${Date.now()}-${index + 1}-${safeBase}${parsed.extension}`;
    const filePath = path.join(UPLOAD_DIR, id, fileName);
    await fs.writeFile(filePath, parsed.buffer);
    const publicPath = `/uploads/nitro-repacks/${id}/${fileName}`;
    imagePaths.push(publicPath);
  }

  const variants = normalizeVariants(input.variants);

  const product: Product = {
    id,
    name: input.name.trim(),
    description: input.description?.trim() ?? undefined,
    price: Number(input.price),
    discountedPrice: input.discountedPrice ? Number(input.discountedPrice) : undefined,
    tag: input.tag?.trim() || undefined,
    category: input.category,
    variants,
    image: imagePaths[0],
    images: imagePaths,
    status: "Ativo",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await writeProducts([...products, product]);
  return product;
}
