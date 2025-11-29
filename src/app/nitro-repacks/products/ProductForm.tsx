"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { createProduct, updateProduct } from "../admin/actions";
import { useRouter } from "next/navigation";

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

type ProductFormProps = {
    initialData?: {
        id: string;
        name: string;
        description: string;
        price: number;
        discountedPrice?: number;
        tag?: string;
        category: string;
        images: { url: string; id: string }[];
        variants: {
            id: string;
            sku: string;
            size?: string;
            color?: string;
            stockQuantity: number;
            priceAdjustment: number;
        }[];
    };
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

async function fileToPayload(file: File): Promise<{ name: string; type: string; data: string }> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error ?? new Error("Falha ao ler arquivo"));
        reader.readAsDataURL(file);
    });

    // Upload to Cloudinary
    try {
        const response = await fetch('/api/upload-image', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                image: dataUrl,
                folder: 'portfolio/products',
            }),
        });

        const result = await response.json();

        if (result.success && result.url) {
            return {
                name: file.name,
                type: file.type,
                data: result.url,
            };
        }
    } catch (error) {
        console.error('Cloudinary upload failed, falling back to base64:', error);
    }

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

function ProductDetailsCard({ defaultValues }: { defaultValues?: any }) {
    return (
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="text-lg font-semibold text-gray-900">Informações básicas</div>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
                <div>
                    <label htmlFor="name" className="text-sm font-medium">
                        Título
                    </label>
                    <Input
                        id="name"
                        name="name"
                        placeholder="Ex.: Camiseta Drop 07"
                        required
                        defaultValue={defaultValues?.name}
                    />
                </div>
                <div>
                    <label htmlFor="description" className="text-sm font-medium">
                        Descrição
                    </label>
                    <Textarea
                        id="description"
                        name="description"
                        placeholder="Resumo para a vitrine"
                        className="min-h-[120px]"
                        defaultValue={defaultValues?.description}
                    />
                    <p className="text-sm text-muted-foreground">
                        Descreva os diferenciais do drop. Este texto aparece no detail page e em mensagens de marketing.
                    </p>
                </div>
                <div>
                    <label htmlFor="tag" className="text-sm font-medium">
                        Selo
                    </label>
                    <Input
                        id="tag"
                        name="tag"
                        placeholder="Ex.: New, Promo, Drop"
                        defaultValue={defaultValues?.tag}
                    />
                    <p className="text-sm text-muted-foreground">Tag opcional exibida como badge no card do produto.</p>
                </div>
            </CardContent>
        </Card>
    );
}

type ProductImagesCardProps = {
    files: File[];
    existingImages: { url: string; id: string }[];
    onFilesChange: (next: File[]) => void;
    onRemoveExisting: (id: string) => void;
};

function ProductImagesCard({ files, existingImages, onFilesChange, onRemoveExisting }: ProductImagesCardProps) {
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
        const available = Math.max(0, MAX_FILES - (files.length + existingImages.length));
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

    const totalImages = files.length + existingImages.length;
    const remainingSlots = Math.max(0, MAX_FILES - totalImages);

    return (
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="text-lg font-semibold text-gray-900">Imagens do produto</div>
            </CardHeader>
            <CardContent className="p-6">
                <div
                    className={`
            relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 ease-out
            ${dragging
                            ? 'border-black bg-gray-50 scale-[1.02] shadow-lg'
                            : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50'
                        }
            ${totalImages === 0 ? 'p-12' : 'p-6'}
          `}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                >
                    {totalImages === 0 ? (
                        <>
                            <div className="flex justify-center">
                                <div className={`
                  relative rounded-full bg-gradient-to-br from-gray-100 to-gray-200 p-6 transition-transform duration-300
                  ${dragging ? 'scale-110' : 'scale-100'}
                `}>
                                    <Upload className={`h-8 w-8 text-gray-600 transition-all duration-300 ${dragging ? 'animate-bounce' : ''}`} />
                                </div>
                            </div>
                            <div className="mt-6 text-center">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {dragging ? 'Solte as imagens aqui' : 'Adicione fotos do produto'}
                                </h3>
                                <p className="mt-2 text-sm text-gray-500">
                                    Arraste e solte ou clique para selecionar
                                </p>
                            </div>
                            <div className="mt-6 flex justify-center">
                                <Button
                                    type="button"
                                    className="bg-black text-white hover:bg-black/90 shadow-md hover:shadow-lg transition-all duration-200"
                                    onClick={() => inputRef.current?.click()}
                                >
                                    <Upload className="mr-2 h-4 w-4" />
                                    Selecionar arquivos
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-black p-2">
                                        <Upload className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {totalImages} {totalImages === 1 ? 'imagem' : 'imagens'} selecionada{totalImages === 1 ? '' : 's'}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {remainingSlots > 0 ? `Você pode adicionar mais ${remainingSlots}` : 'Limite atingido'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                {/* Existing Images */}
                                {existingImages.map((img, index) => (
                                    <div
                                        key={img.id}
                                        className="group relative aspect-square overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50 transition-all duration-200 hover:border-black hover:shadow-md"
                                    >
                                        <Image
                                            src={img.url}
                                            alt="Product image"
                                            width={200}
                                            height={200}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                        />
                                        <div className="absolute left-2 top-2 rounded-md bg-blue-600/90 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                                            Salva
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onRemoveExisting(img.id)}
                                            className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white opacity-0 shadow-lg transition-all duration-200 hover:bg-red-600 hover:scale-110 group-hover:opacity-100"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}

                                {/* New Files */}
                                {previews.map((preview, index) => (
                                    <div
                                        key={preview.key}
                                        className="group relative aspect-square overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50 transition-all duration-200 hover:border-black hover:shadow-md"
                                    >
                                        <Image
                                            src={preview.url}
                                            alt={preview.file.name}
                                            width={200}
                                            height={200}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                        />
                                        <div className="absolute left-2 top-2 rounded-md bg-green-600/90 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                                            Nova
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeAt(index)}
                                            className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white opacity-0 shadow-lg transition-all duration-200 hover:bg-red-600 hover:scale-110 group-hover:opacity-100"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}

                                {remainingSlots > 0 && (
                                    <button
                                        type="button"
                                        className="group aspect-square overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 transition-all duration-200 hover:border-black hover:bg-gray-100 hover:shadow-md"
                                        onClick={() => inputRef.current?.click()}
                                    >
                                        <div className="flex h-full flex-col items-center justify-center gap-2 transition-transform duration-200 group-hover:scale-110">
                                            <div className="rounded-full bg-black p-2 transition-colors duration-200 group-hover:bg-black/90">
                                                <Plus className="h-5 w-5 text-white" />
                                            </div>
                                            <span className="text-xs font-medium text-gray-600 group-hover:text-black">
                                                Adicionar
                                            </span>
                                        </div>
                                    </button>
                                )}
                            </div>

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
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="flex items-center justify-between gap-3">
                    <div className="text-lg font-semibold text-gray-900">Variantes</div>
                    <Button type="button" size="sm" onClick={addVariant} className="bg-black text-white hover:bg-black/90 border-2 border-black">
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar variante
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
                {variants.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Cadastre tamanhos, cores e SKUs diferentes. Eles serão exibidos no card e controlam o estoque.
                    </p>
                )}
                <div className="space-y-3">
                    {variants.map((variant) => (
                        <div
                            key={variant.id}
                            className="grid gap-3 rounded-xl border border-dashed border-gray-200 p-4 md:grid-cols-[1.3fr_0.9fr_0.9fr_0.6fr_0.9fr_auto]"
                        >
                            <div>
                                <label className="text-xs font-medium uppercase text-muted-foreground">SKU</label>
                                <Input
                                    value={variant.sku}
                                    onChange={(event) => updateVariant(variant.id, { sku: event.target.value })}
                                    placeholder="Ex.: DROP-TEE-P"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium uppercase text-muted-foreground">Tamanho</label>
                                <Input
                                    value={variant.size}
                                    onChange={(event) => updateVariant(variant.id, { size: event.target.value })}
                                    placeholder="P, M, 38..."
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium uppercase text-muted-foreground">Cor</label>
                                <Input
                                    value={variant.color}
                                    onChange={(event) => updateVariant(variant.id, { color: event.target.value })}
                                    placeholder="Black, White..."
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium uppercase text-muted-foreground">Estoque</label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={variant.stock}
                                    onChange={(event) => updateVariant(variant.id, { stock: event.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium uppercase text-muted-foreground">Preço personalizado</label>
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
                                    className="text-red-500 hover:text-red-600"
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

function ProductPricingCard({ defaultValues }: { defaultValues?: any }) {
    return (
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="text-lg font-semibold text-gray-900">Preços</div>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
                <div>
                    <label htmlFor="price" className="text-sm font-medium">
                        Preço base
                    </label>
                    <Input
                        id="price"
                        name="price"
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="R$"
                        required
                        defaultValue={defaultValues?.price}
                    />
                </div>
                <div>
                    <label htmlFor="discountedPrice" className="text-sm font-medium">
                        Preço promocional
                    </label>
                    <Input
                        id="discountedPrice"
                        name="discountedPrice"
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="Opcional"
                        defaultValue={defaultValues?.discountedPrice}
                    />
                </div>
                <div className="text-sm text-muted-foreground">
                    Acrescente regras de desconto no painel de promoções ou configure um preço promocional fixo.
                </div>
            </CardContent>
        </Card>
    );
}

function ProductStatusCard() {
    return (
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="text-lg font-semibold text-gray-900">Status</div>
            </CardHeader>
            <CardContent className="p-6">
                <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Produtos criados aqui entram como &quot;Ativo&quot; automaticamente.</p>
                    <p>Use o painel de produtos para pausar, esgotar ou arquivar um item.</p>
                </div>
            </CardContent>
        </Card>
    );
}

function ProductCategoryCard({ defaultValues }: { defaultValues?: any }) {
    return (
        <Card className="border-gray-200 shadow-sm">
            <CardHeader className="px-6 pt-6">
                <div className="text-lg font-semibold text-gray-900">Categoria</div>
            </CardHeader>
            <CardContent className="space-y-3 p-6">
                <div>
                    <label htmlFor="category" className="text-sm font-medium">
                        Categoria principal
                    </label>
                    <Select name="category" defaultValue={defaultValues?.category || ""}>
                        <SelectTrigger className="w-full bg-white">
                            <SelectValue placeholder="Selecionar categoria" />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="Apparel">Apparel</SelectItem>
                            <SelectItem value="Sneakers">Sneakers</SelectItem>
                            <SelectItem value="Accessories">Accessories</SelectItem>
                            <SelectItem value="Electronics">Electronics</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <p className="text-sm text-muted-foreground">
                    Categorias são usadas nos filtros da vitrine e em regras de promoção.
                </p>
            </CardContent>
        </Card>
    );
}

export default function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter();
    const [files, setFiles] = React.useState<File[]>([]);
    const [existingImages, setExistingImages] = React.useState<{ url: string; id: string }[]>(initialData?.images || []);

    // Initialize variants from initialData or empty
    const [variants, setVariants] = React.useState<VariantFormState[]>(
        initialData?.variants.map(v => ({
            id: v.id,
            sku: v.sku,
            size: v.size || "",
            color: v.color || "",
            stock: v.stockQuantity.toString(),
            priceOverride: (initialData.price + v.priceAdjustment).toString()
        })) || []
    );

    const [feedback, setFeedback] = React.useState<FeedbackState | null>(null);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const formRef = React.useRef<HTMLFormElement>(null);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFeedback(null);

        if (files.length === 0 && existingImages.length === 0) {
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
                category: categoryRaw || undefined,
                variants: normalizedVariants,
                images: imagesPayload,
                existingImageIds: existingImages.map(img => img.id), // Send IDs of images to keep
            };

            let result;
            if (initialData) {
                result = await updateProduct(initialData.id, payload);
            } else {
                result = await createProduct(payload);
            }

            if (!result.ok) {
                throw new Error(result.error ?? "Erro ao salvar o produto.");
            }

            setFeedback({
                type: "success",
                message: `Produto "${result.product?.name ?? 'salvo'}" atualizado com sucesso.`,
            });

            if (!initialData) {
                setFiles([]);
                setVariants([]);
                form.reset();
            }

            // Redirect to products list after short delay
            setTimeout(() => {
                router.push("/nitro-repacks/admin/products");
                router.refresh();
            }, 1500);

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
        <div className="space-y-6 p-6">
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild className="h-10 w-10 border-gray-200">
                            <Link href="/nitro-repacks/admin/products">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                                {initialData ? "Editar produto" : "Novo produto"}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {initialData
                                    ? "Atualize as informações, preços e estoque do produto."
                                    : "Cadastre o próximo drop com imagens, preços, descrição completa e variantes."}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="border-2 border-gray-300 hover:bg-gray-100"
                            onClick={() => {
                                if (confirm("Tem certeza que deseja descartar as alterações?")) {
                                    router.push("/nitro-repacks/admin/products");
                                }
                            }}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="bg-black text-white hover:bg-gray-800">
                            {isSubmitting ? "Salvando..." : "Salvar"}
                        </Button>
                    </div>
                </div>

                {feedback && <FeedbackMessage feedback={feedback} />}

                <div className="grid gap-6 lg:grid-cols-6">
                    <div className="space-y-6 lg:col-span-4">
                        <ProductDetailsCard defaultValues={initialData} />
                        <ProductImagesCard
                            files={files}
                            existingImages={existingImages}
                            onFilesChange={setFiles}
                            onRemoveExisting={(id) => setExistingImages(prev => prev.filter(img => img.id !== id))}
                        />
                        <ProductVariantsCard variants={variants} onChange={setVariants} />
                    </div>
                    <div className="space-y-6 lg:col-span-2">
                        <ProductPricingCard defaultValues={initialData} />
                        <ProductStatusCard />
                        <ProductCategoryCard defaultValues={initialData} />
                    </div>
                </div>
            </form>
        </div>
    );
}
