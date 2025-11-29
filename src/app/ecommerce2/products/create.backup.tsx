"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProductCatalog } from "../ProductCatalogContext";
import type { Category, Product, ProductImageUpload } from "../types";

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

function ProductDetailsCard() {
  return (
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="leading-none font-semibold">Informações básicas</div>
      </CardHeader>
      <CardContent className="space-y-4 px-6 pb-6 pt-0">
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Título
          </label>
          <Input id="name" name="name" placeholder="Ex.: Camiseta Drop 07" required />
        </div>
        <div>
          <label htmlFor="description" className="text-sm font-medium">
            Descrição
          </label>
          <textarea
            id="description"
            name="description"
            placeholder="Resumo para a vitrine"
            className="min-h-[120px] w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-xs transition focus-visible:border-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20"
          />
          <p className="text-sm text-gray-500">
            Descreva os diferenciais do drop. Este texto aparece no detail page e em mensagens de marketing.
          </p>
        </div>
        <div>
          <label htmlFor="tag" className="text-sm font-medium">
            Selo
          </label>
          <Input id="tag" name="tag" placeholder="Ex.: New, Promo, Drop" />
          <p className="text-sm text-gray-500">Tag opcional exibida como badge no card do produto.</p>
        </div>
      </CardContent>
    </Card>
  );
}

type ProductImagesCardProps = {
  files: File[];
  onFilesChange: (next: File[]) => void;
};

function ProductImagesCard({ files, onFilesChange }: ProductImagesCardProps) {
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

  return (
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="leading-none font-semibold">Imagens do produto</div>
      </CardHeader>
      <CardContent className="px-6 pb-6 pt-0">
        <div
          className="relative flex min-h-52 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center transition-colors data-[dragging=true]:border-gray-400 data-[dragging=true]:bg-gray-100 data-[has-files=true]:items-start data-[has-files=true]:justify-start data-[has-files=true]:border data-[has-files=true]:border-gray-200 data-[has-files=true]:bg-white"
          data-dragging={dragging}
          data-has-files={files.length > 0}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {files.length === 0 ? (
            <>
              <div className="flex size-12 items-center justify-center rounded-full border border-gray-200 bg-white">
                <Upload className="size-5 text-gray-500" />
              </div>
              <div className="text-sm font-medium text-gray-700">Arraste e solte imagens</div>
              <div className="text-xs text-gray-500">PNG, JPG ou WEBP até 5MB · máx. {MAX_FILES} arquivos</div>
              <Input
                ref={inputRef}
                type="file"
                multiple
                accept="image/*"
                className="sr-only"
                onChange={handleSelect}
              />
              <Button
                type="button"
                variant="outline"
                className="mt-4 border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                onClick={() => inputRef.current?.click()}
              >
                Selecionar arquivos
              </Button>
            </>
          ) : (
            <div className="flex flex-wrap gap-3">
              {previews.map((preview, index) => (
                <div
                  key={preview.key}
                  className="relative h-28 w-28 overflow-hidden rounded-xl border border-gray-200 bg-white"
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
                    aria-label="Remover imagem"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {remainingSlots > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-28 w-28 border border-dashed border-gray-300 text-gray-500 hover:bg-gray-100"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload className="mx-auto" />
                </Button>
              )}
              <Input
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
        <p className="mt-3 text-xs text-gray-500">
          {remainingSlots > 0
            ? `Você ainda pode adicionar ${remainingSlots} imagem${remainingSlots > 1 ? "s" : ""}.`
            : "Limite máximo de imagens atingido."}
        </p>
      </CardContent>
    </Card>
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
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-none font-semibold">Variantes</div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
            onClick={addVariant}
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar variante
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-6 pb-6 pt-0">
        {variants.length === 0 && (
          <p className="text-sm text-gray-500">
            Cadastre tamanhos, cores e SKUs diferentes. Eles serão exibidos no card e controlam o estoque.
          </p>
        )}
        <div className="space-y-3">
          {variants.map((variant) => (
            <div
              key={variant.id}
              className="grid gap-3 rounded-xl border border-dashed border-gray-200 bg-white p-4 md:grid-cols-[1.3fr_0.9fr_0.9fr_0.6fr_0.9fr_auto]"
            >
              <div>
                <label className="text-xs font-medium uppercase text-gray-500">SKU</label>
                <Input
                  value={variant.sku}
                  onChange={(event) => updateVariant(variant.id, { sku: event.target.value })}
                  placeholder="Ex.: DROP-TEE-P"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-gray-500">Tamanho</label>
                <Input
                  value={variant.size}
                  onChange={(event) => updateVariant(variant.id, { size: event.target.value })}
                  placeholder="P, M, 38..."
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-gray-500">Cor</label>
                <Input
                  value={variant.color}
                  onChange={(event) => updateVariant(variant.id, { color: event.target.value })}
                  placeholder="Black, White..."
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-gray-500">Estoque</label>
                <Input
                  type="number"
                  min={0}
                  value={variant.stock}
                  onChange={(event) => updateVariant(variant.id, { stock: event.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase text-gray-500">Preço personalizado</label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={variant.priceOverride}
                  onChange={(event) => updateVariant(variant.id, { priceOverride: event.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className="flex items-end justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  onClick={() => removeVariant(variant.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ProductPricingCard() {
  return (
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="leading-none font-semibold">Preços</div>
      </CardHeader>
      <CardContent className="space-y-4 px-6 pb-6 pt-0">
        <div>
          <label htmlFor="price" className="text-sm font-medium">
            Preço base
          </label>
          <Input id="price" name="price" type="number" min={0} step="0.01" placeholder="R$" required />
        </div>
        <div>
          <label htmlFor="discountedPrice" className="text-sm font-medium">
            Preço promocional
          </label>
          <Input id="discountedPrice" name="discountedPrice" type="number" min={0} step="0.01" placeholder="Opcional" />
        </div>
        <div className="text-sm text-gray-500">
          Acrescente regras de desconto no painel de promoções ou configure um preço promocional fixo.
        </div>
      </CardContent>
    </Card>
  );
}

function ProductStatusCard() {
  return (
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="leading-none font-semibold">Status</div>
      </CardHeader>
      <CardContent className="px-6 pb-6 pt-0">
        <div className="space-y-2 text-sm text-gray-500">
          <p>Produtos criados aqui entram como &quot;Ativo&quot; automaticamente.</p>
          <p>Use o painel de produtos para pausar, esgotar ou arquivar um item.</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductCategoryCard() {
  return (
    <Card className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white py-6 text-gray-900 shadow-xs">
      <CardHeader className="px-6">
        <div className="leading-none font-semibold">Categoria</div>
      </CardHeader>
      <CardContent className="space-y-3 px-6 pb-6 pt-0">
        <div>
          <label htmlFor="category" className="text-sm font-medium">
            Categoria principal
          </label>
          <select
            id="category"
            name="category"
            className="h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm shadow-xs transition focus-visible:border-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20"
            defaultValue=""
          >
            <option value="" disabled>
              Selecionar categoria
            </option>
            <option value="Apparel">Apparel</option>
            <option value="Sneakers">Sneakers</option>
            <option value="Accessories">Accessories</option>
            <option value="Electronics">Electronics</option>
          </select>
        </div>
        <p className="text-sm text-gray-500">
          Categorias são usadas nos filtros da vitrine e em regras de promoção.
        </p>
      </CardContent>
    </Card>
  );
}

export default function CreateProductPage() {
  const { upsertProduct } = useProductCatalog();
  const [files, setFiles] = React.useState<File[]>([]);
  const [variants, setVariants] = React.useState<VariantFormState[]>([]);
  const [feedback, setFeedback] = React.useState<FeedbackState | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (files.length === 0) {
      setFeedback({ type: "error", message: "Adicione pelo menos uma imagem para o produto." });
      return;
    }

    const form = formRef.current ?? event.currentTarget;
    const formData = new FormData(form);

    const name = (formData.get("name") as string | null)?.trim() ?? "";
    const description = (formData.get("description") as string | null)?.trim() ?? "";
    const tag = (formData.get("tag") as string | null)?.trim() ?? "";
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
      const imagesPayload = await Promise.all(files.map(fileToPayload));
      const normalizedVariants = variants
        .map((variant) => ({
          sku: variant.sku.trim(),
          size: variant.size.trim() || undefined,
          color: variant.color.trim() || undefined,
          stock: parseInteger(variant.stock),
          priceOverride: parseNumberFromString(variant.priceOverride),
        }))
        .filter((variant) => variant.sku.length > 0);

      const payload = {
        name,
        description: description || undefined,
        price,
        discountedPrice: discountedPrice ?? undefined,
        tag: tag || undefined,
        category: (categoryRaw || undefined) as Category | undefined,
        variants: normalizedVariants,
        images: imagesPayload,
      };

      const response = await fetch("/api/ecommerce2/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error ?? "Erro ao salvar o produto.");
      }
      const created: Product = data.product;
      upsertProduct(created);
      setFeedback({
        type: "success",
        message: `Produto "${created.name}" publicado com sucesso.`,
      });
      setFiles([]);
      setVariants([]);
      form.reset();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Falha ao salvar produto.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 lg:px-6">
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                className="border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                asChild
              >
                <Link href="/ecommerce2/admin/products">
                  <ArrowLeft className="size-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Novo produto</h1>
                <p className="text-sm text-gray-500">
                  Cadastre o próximo drop com imagens, preços, descrição completa e variantes.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                onClick={() => {
                  formRef.current?.reset();
                  setFiles([]);
                  setVariants([]);
                  setFeedback(null);
                }}
              >
                Descartar
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border border-gray-200 bg-white text-gray-400"
                disabled
              >
                Salvar rascunho
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Publicando..." : "Publicar"}
              </Button>
            </div>
          </div>

          {feedback && <FeedbackMessage feedback={feedback} />}

          <div className="grid gap-4 lg:grid-cols-6">
            <div className="space-y-4 lg:col-span-4">
              <ProductDetailsCard />
              <ProductImagesCard files={files} onFilesChange={setFiles} />
              <ProductVariantsCard variants={variants} onChange={setVariants} />
            </div>
            <div className="space-y-4 lg:col-span-2">
              <ProductPricingCard />
              <ProductStatusCard />
              <ProductCategoryCard />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
