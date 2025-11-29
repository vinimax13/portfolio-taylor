import { readProducts, getProductById as loadProductById } from "./data/product-store";

export type { Product } from "./types";

export async function getProducts() {
  return readProducts();
}

export const getProductById = loadProductById;
