"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Upload, X } from "lucide-react";
import { useProductCatalog } from "@/app/ecommerce2/ProductCatalogContext";
import type { Category, Product, ProductImageUpload } from "@/app/ecommerce2/types";

const MAX_FILES = 3;

type FeedbackState = {
  type: "success" | "error";
  message: string;
};

type VariantFormState = {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: string;
  priceOverride: string;
};

function createVariant(): VariantFormState {
  return {
    id: Math.random().toString(36).slice(2, 10),
    sku: "",
    size: "",
    color: "",
    stock: "0",
    priceOverride: "",
  };
}

function parseNumberFromString(value: string) {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (normalized.length === 0) return undefined;
  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function parseNumberEntry(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return undefined;
  return parseNumberFromString(value);
}

function parseInteger(value: string) {
  const trimmed = value.trim();
  if (trimmed.length === 0) return 0;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

async function fileToPayload(file: File): Promise<ProductImageUpload> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Falha ao ler arquivo"));
    reader.readAsDataURL(file);
  });
  return {
    name: file.name,
    type: file.type,
    data: dataUrl,
  };
}

function FeedbackMessage({ feedback }: { feedback: FeedbackState }) {
  const baseClass =
    feedback.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-red-200 bg-red-50 text-red-700";
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${baseClass}`}>
      {feedback.message}
    </div>
  );
}

function ProductDetailsCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white py-6 shadow-sm">
      <div className="px-6">
        <div className="text-base font-semibold text-slate-900">Product Details</div>
      </div>
      <div className="space-y-4 px-6">
        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium text-slate-900">
            Name
          </label>
          <input
            id="name"
            name="name"
            defaultValue={product.name}
            placeholder="Ex.: Camiseta Drop 07"
            required
            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition focus-visible:border-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="description" className="text-sm font-medium text-slate-900">
            Description (Optional)
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={product.description}
            placeholder="Resumo para a vitrine"
            className="min-h-[120px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition focus-visible:border-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
          />
          <p className="text-sm text-slate-500">
            Set a description to the product for better visibility.
          </p>
        </div>
      </div>
    </div>
  );
}

type ProductImagesCardProps = {
  files: File[];
  existingImages: string[];
  onFilesChange: (next: File[]) => void;
};

function ProductImagesCard({ files, existingImages, onFilesChange }: ProductImagesCardProps) {
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const previews = React.useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        key: `${file.name}-${file.lastModified}`,
      })),
    [files],
  );

  React.useEffect(
    () => () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    },
    [previews],
  );

  const appendFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    const allowed = incoming.filter((file) => file.type.startsWith("image/"));
    if (!allowed.length) return;
    const available = Math.max(0, MAX_FILES - files.length);
    if (available <= 0) return;
    const next = [...files, ...allowed.slice(0, available)];
    onFilesChange(next);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    appendFiles(Array.from(event.dataTransfer.files));
  };

  const handleSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    appendFiles(Array.from(event.target.files));
    event.target.value = "";
  };

  const removeAt = (index: number) => {
    const next = files.filter((_, idx) => idx !== index);
    onFilesChange(next);
  };

  const remainingSlots = Math.max(0, MAX_FILES - files.length);
  const hasImages = files.length > 0 || existingImages.length > 0;

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white py-6 shadow-sm">
      <div className="px-6">
        <div className="text-base font-semibold text-slate-900">Product Images</div>
      </div>
      <div className="px-6">
        <div
          className={`relative flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-200 p-4 transition-colors ${
            dragging ? "bg-slate-50" : ""
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {!hasImages ? (
            <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
              <div className="mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white">
                <Upload className="size-4 text-slate-600" />
              </div>
              <p className="mb-1.5 text-sm font-medium text-slate-900">Drop your images here</p>
              <p className="text-xs text-slate-500">PNG or JPG (max. 5MB)</p>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/*"
                className="sr-only"
                onChange={handleSelect}
              />
              <button
                type="button"
                className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-xs transition hover:bg-slate-50"
                onClick={() => inputRef.current?.click()}
              >
                <Upload className="size-4" />
                Select images
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {existingImages.length > 0 && files.length === 0 && (
                <>
                  {existingImages.map((imgUrl, index) => (
                    <div
                      key={`existing-${index}`}
                      className="relative h-28 w-28 overflow-hidden rounded-xl border border-slate-200"
                    >
                      <Image
                        src={imgUrl}
                        alt={`Existing image ${index + 1}`}
                        width={112}
                        height={112}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 rounded-full bg-blue-500 px-2 py-0.5 text-xs text-white">
                        Current
                      </span>
                    </div>
                  ))}
                </>
              )}
              {previews.map((preview, index) => (
                <div
                  key={preview.key}
                  className="relative h-28 w-28 overflow-hidden rounded-xl border border-slate-200"
                >
                  <Image
                    src={preview.url}
                    alt={preview.file.name}
                    width={112}
                    height={112}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeAt(index)}
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {remainingSlots > 0 && (
                <button
                  type="button"
                  className="h-28 w-28 rounded-md border border-slate-200 bg-white hover:bg-slate-50"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload className="mx-auto size-5 text-slate-600" />
                </button>
              )}
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/*"
                className="sr-only"
                onChange={handleSelect}
              />
            </div>
          )}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          {files.length > 0
            ? `${files.length} nova(s) imagem(ns) selecionada(s). As imagens antigas serão substituídas.`
            : existingImages.length > 0
            ? "Mostrando imagens atuais. Adicione novas imagens para substituí-las."
            : `Você ainda pode adicionar ${remainingSlots} imagem${remainingSlots > 1 ? "s" : ""}.`}
        </p>
      </div>
    </div>
  );
}

type ProductVariantsCardProps = {
  variants: VariantFormState[];
  onChange: (next: VariantFormState[]) => void;
};

function ProductVariantsCard({ variants, onChange }: ProductVariantsCardProps) {
  const addVariant = () => onChange([...variants, createVariant()]);
  const updateVariant = (id: string, patch: Partial<VariantFormState>) =>
    onChange(variants.map((variant) => (variant.id === id ? { ...variant, ...patch } : variant)));
  const removeVariant = (id: string) => onChange(variants.filter((variant) => variant.id !== id));

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-6 px-6 py-6">
        <div className="text-base font-semibold text-slate-900">Variants</div>
      </div>
      <div className="space-y-4 px-6 pb-6">
        {variants.length === 0 && (
          <p className="text-sm text-slate-500">
            Cadastre tamanhos, cores e SKUs diferentes. Eles serão exibidos no card e controlam o estoque.
          </p>
        )}
        <div className="space-y-3">
          {variants.map((variant) => (
            <div
              key={variant.id}
              className="grid gap-3 rounded-xl border border-dashed border-slate-200 p-4 md:grid-cols-[1.3fr_0.9fr_0.9fr_0.6fr_0.9fr_auto]"
            >
              <div>
                <label className="text-xs font-medium uppercase text-slate-500">SKU</label>
                <input
                  value={variant.sku}
                  onChange={(event) => updateVariant(variant.id, { sku: event.target.value })}
                  placeholder="Ex.: DROP-TEE-P"
                  required
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-slate-500">Tamanho</label>
                <input
                  value={variant.size}
                  onChange={(event) => updateVariant(variant.id, { size: event.target.value })}
                  placeholder="P, M, 38..."
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-slate-500">Cor</label>
                <input
                  value={variant.color}
                  onChange={(event) => updateVariant(variant.id, { color: event.target.value })}
                  placeholder="Black, White..."
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-slate-500">Estoque</label>
                <input
                  type="number"
                  min={0}
                  value={variant.stock}
                  onChange={(event) => updateVariant(variant.id, { stock: event.target.value })}
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-slate-500">Preço</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={variant.priceOverride}
                  onChange={(event) => updateVariant(variant.id, { priceOverride: event.target.value })}
                  placeholder="Opcional"
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
                />
              </div>
              <div className="flex items-end justify-end">
                <button
                  type="button"
                  onClick={() => removeVariant(variant.id)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center border-t border-slate-200">
        <button
          type="button"
          onClick={addVariant}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-none rounded-b-xl text-sm font-medium text-slate-900 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Add Variant
        </button>
      </div>
    </div>
  );
}

function ProductPricingCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white py-6 shadow-sm">
      <div className="px-6">
        <div className="text-base font-semibold text-slate-900">Pricing</div>
      </div>
      <div className="space-y-4 px-6">
        <div className="grid gap-2">
          <label htmlFor="price" className="text-sm font-medium text-slate-900">
            Base Price
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step="0.01"
            defaultValue={product.price}
            placeholder="R$"
            required
            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="discountedPrice" className="text-sm font-medium text-slate-900">
            Discounted Price
          </label>
          <input
            id="discountedPrice"
            name="discountedPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={product.discountedPrice}
            placeholder="Opcional"
            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs"
          />
        </div>
      </div>
    </div>
  );
}

function ProductCategoryCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white py-6 shadow-sm">
      <div className="px-6">
        <div className="text-base font-semibold text-slate-900">Categories</div>
      </div>
      <div className="space-y-4 px-6">
        <div className="grid gap-2">
          <select
            name="category"
            defaultValue={product.category || ""}
            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs"
          >
            <option value="" disabled>
              Select a category
            </option>
            <option value="Apparel">Apparel</option>
            <option value="Sneakers">Sneakers</option>
            <option value="Accessories">Accessories</option>
            <option value="Electronics">Electronics</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const { products, upsertProduct } = useProductCatalog();
  const [product, setProduct] = React.useState<Product | null>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  const [variants, setVariants] = React.useState<VariantFormState[]>([]);
  const [feedback, setFeedback] = React.useState<FeedbackState | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await fetch(`/api/ecommerce2/products?id=${productId}`);
        const data = await response.json();
        if (data.ok && data.product) {
          setProduct(data.product);
          // Convert product variants to form state
          if (data.product.variants) {
            const formVariants = data.product.variants.map((v: any) => ({
              id: Math.random().toString(36).slice(2, 10),
              sku: v.sku || "",
              size: v.size || "",
              color: v.color || "",
              stock: String(v.stock || 0),
              priceOverride: v.priceOverride ? String(v.priceOverride) : "",
            }));
            setVariants(formVariants);
          }
        } else {
          setFeedback({ type: "error", message: "Produto não encontrado" });
        }
      } catch (error) {
        setFeedback({ type: "error", message: "Erro ao carregar produto" });
      } finally {
        setIsLoading(false);
      }
    };

    if (productId) {
      loadProduct();
    }
  }, [productId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const form = formRef.current ?? event.currentTarget;
    const formData = new FormData(form);

    const name = (formData.get("name") as string | null)?.trim() ?? "";
    const description = (formData.get("description") as string | null)?.trim() ?? "";
    const categoryRaw = (formData.get("category") as string | null)?.trim() ?? "";
    const price = parseNumberEntry(formData.get("price"));
    const discountedPrice = parseNumberEntry(formData.get("discountedPrice"));

    if (!name) {
      setFeedback({ type: "error", message: "Informe o título do produto." });
      return;
    }
    if (price === undefined || price <= 0) {
      setFeedback({ type: "error", message: "Defina um preço base maior que zero." });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        name,
        description: description || undefined,
        price,
        discountedPrice: discountedPrice ?? undefined,
        category: (categoryRaw || undefined) as Category | undefined,
      };

      // Only include images if new ones were uploaded
      if (files.length > 0) {
        const imagesPayload = await Promise.all(files.map(fileToPayload));
        payload.images = imagesPayload;
      }

      // Include variants
      const normalizedVariants = variants
        .map((variant) => ({
          sku: variant.sku.trim(),
          size: variant.size.trim() || undefined,
          color: variant.color.trim() || undefined,
          stock: parseInteger(variant.stock),
          priceOverride: parseNumberFromString(variant.priceOverride),
        }))
        .filter((variant) => variant.sku.length > 0);

      payload.variants = normalizedVariants;

      const response = await fetch(`/api/ecommerce2/products?id=${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error ?? "Erro ao atualizar o produto.");
      }
      const updated: Product = data.product;
      upsertProduct(updated);
      setFeedback({
        type: "success",
        message: `Produto "${updated.name}" atualizado com sucesso.`,
      });

      // Redirect after success
      setTimeout(() => {
        router.push("/ecommerce2/admin/products");
      }, 1500);
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Falha ao atualizar produto.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] py-8">
        <p className="text-center text-slate-500">Carregando produto...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1200px] py-8">
        <p className="text-center text-red-500">Produto não encontrado</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div className="mb-4 flex flex-col justify-between space-y-4 lg:flex-row lg:items-center lg:space-y-2">
          <div className="flex items-center gap-4">
            <Link
              href="/ecommerce2/admin/products"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-900 shadow-xs hover:bg-slate-50"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Edit Product</h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => router.push("/ecommerce2/admin/products")}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-slate-200 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {feedback && <FeedbackMessage feedback={feedback} />}

        <div className="grid gap-4 lg:grid-cols-6">
          <div className="space-y-4 lg:col-span-4">
            <ProductDetailsCard product={product} />
            <ProductImagesCard files={files} existingImages={product.images || []} onFilesChange={setFiles} />
            <ProductVariantsCard variants={variants} onChange={setVariants} />
          </div>
          <div className="space-y-4 lg:col-span-2">
            <ProductPricingCard product={product} />
            <ProductCategoryCard product={product} />
          </div>
        </div>
      </form>
    </div>
  );
}
