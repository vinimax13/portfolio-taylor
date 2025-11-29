"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Eye, EyeOff, Image as ImageIcon, Edit } from "lucide-react";
import NextImage from "next/image";
import { addHomepageImage, deleteHomepageImage, toggleHomepageImageStatus, updateHomepageImage, type HomepageImageData } from "./actions";

type HomepageImagesViewProps = {
  initialImages: HomepageImageData[];
};

export default function HomepageImagesView({ initialImages }: HomepageImagesViewProps) {
  const [images, setImages] = useState(initialImages);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingImage, setEditingImage] = useState<HomepageImageData | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);

  const compressImage = async (file: File, maxWidth: number, maxHeight: number, quality: number = 0.85): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Calculate new dimensions while maintaining aspect ratio
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }

          // Use better image smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const base64String = canvas.toDataURL('image/jpeg', quality);
          resolve(base64String);
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (file: File): Promise<string> => {
    try {
      setCompressing(true);
      // Compress image: max 1200x1200 for better payload size, with 75% quality
      const compressed = await compressImage(file, 1200, 1200, 0.75);
      setImagePreview(compressed);
      setCompressing(false);
      return compressed;
    } catch (error) {
      console.error('Error compressing image:', error);
      setCompressing(false);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await handleImageUpload(file);
        setMessage(null);
      } catch (error) {
        setMessage({ type: "error", text: "Erro ao processar imagem" });
        setImagePreview(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setUploading(true);
    setMessage(null);

    if (!imagePreview) {
      setMessage({ type: "error", text: "Selecione uma imagem" });
      setLoading(false);
      setUploading(false);
      return;
    }

    const formData = new FormData(e.currentTarget);
    formData.set("imageUrl", imagePreview);

    const result = await addHomepageImage(formData);

    if (result.success) {
      setMessage({ type: "success", text: "Imagem adicionada com sucesso!" });
      setShowAddForm(false);
      setImagePreview(null);
      setUploading(false);
      window.location.reload();
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao adicionar" });
      setUploading(false);
    }

    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente remover esta imagem?")) return;

    const result = await deleteHomepageImage(id);

    if (result.success) {
      setImages(images.filter((img) => img.id !== id));
      setMessage({ type: "success", text: "Imagem removida!" });
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao remover" });
    }
  };

  const handleToggleStatus = async (id: string) => {
    const result = await toggleHomepageImageStatus(id);

    if (result.success) {
      setImages(
        images.map((img) => (img.id === id ? { ...img, active: !img.active } : img))
      );
      setMessage({ type: "success", text: "Status atualizado!" });
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao atualizar" });
    }
  };

  const handleEdit = (image: HomepageImageData) => {
    setEditingImage(image);
    setEditImagePreview(null);
    setShowAddForm(false);
    setMessage(null);
  };

  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setCompressing(true);
        const compressed = await compressImage(file, 1200, 1200, 0.75);
        setEditImagePreview(compressed);
        setCompressing(false);
        setMessage(null);
      } catch (error) {
        setMessage({ type: "error", text: "Erro ao processar imagem" });
        setEditImagePreview(null);
        setCompressing(false);
      }
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setUploading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    formData.set("id", editingImage!.id);

    // Only set imageUrl if a new image was selected
    if (editImagePreview) {
      formData.set("imageUrl", editImagePreview);
    }

    const result = await updateHomepageImage(formData);

    if (result.success) {
      setMessage({ type: "success", text: "Imagem atualizada com sucesso!" });
      setEditingImage(null);
      setEditImagePreview(null);
      setUploading(false);
      window.location.reload();
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao atualizar" });
      setUploading(false);
    }

    setLoading(false);
  };

  const heroImages = images.filter((img) => img.section === "hero");
  const galleryImages = images.filter((img) => img.section === "gallery");

  return (
    <div className="space-y-6">
      {uploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-2xl bg-white p-8 shadow-2xl">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-black"></div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">Fazendo upload...</h3>
                <p className="mt-1 text-sm text-gray-500">Enviando imagem para o Cloudinary</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Fotos da Homepage</h1>
          <p className="text-xs text-gray-500">
            Gerencie as imagens animadas da página inicial do portfólio
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-black text-white hover:bg-black/90"
        >
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Foto
        </Button>
      </header>

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {showAddForm && (
        <Card className="border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Adicionar Nova Foto</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Imagem *
                </label>

                {!imagePreview ? (
                  <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-white p-8 transition-all duration-300 hover:border-gray-400 hover:bg-gray-50/50">
                    <div className="flex justify-center">
                      <div className="relative rounded-full bg-gradient-to-br from-gray-100 to-gray-200 p-6">
                        <svg className="h-8 w-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>

                    <div className="mt-4 text-center">
                      <h3 className="text-base font-semibold text-gray-900">
                        Adicione uma foto
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Clique para selecionar uma imagem
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
                      <span>PNG, JPG, WEBP</span>
                      <span>•</span>
                      <span>Até 10MB</span>
                      <span>•</span>
                      <span>Otimização automática</span>
                    </div>

                    <input
                      type="file"
                      name="imageFile"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={compressing}
                      className="absolute inset-0 cursor-pointer opacity-0"
                      required
                    />

                    {compressing && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                        <div className="text-center">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black mx-auto"></div>
                          <p className="mt-2 text-sm font-medium text-gray-900">Processando...</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50">
                      <NextImage
                        src={imagePreview}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          const fileInput = document.querySelector<HTMLInputElement>('input[name="imageFile"]');
                          if (fileInput) fileInput.value = '';
                        }}
                        className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white shadow-lg transition-all hover:bg-red-600 hover:scale-110"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Imagem carregada e otimizada - pronta para upload!
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  name="imageFile"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={compressing}
                  className="hidden"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Seção *
                  </label>
                  <Select name="section" defaultValue="hero" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a seção" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hero">Hero (Topo Animado)</SelectItem>
                      <SelectItem value="gallery">Gallery (Galeria)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Orientação
                  </label>
                  <Select name="orientation" defaultValue="portrait">
                    <SelectTrigger>
                      <SelectValue placeholder="Orientação" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait (Retrato)</SelectItem>
                      <SelectItem value="landscape">Landscape (Paisagem)</SelectItem>
                      <SelectItem value="square">Square (Quadrado)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Título (Opcional - apenas para Gallery)
                </label>
                <Input name="title" placeholder="Ex: Vogue Editorial" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Subtítulo (Opcional - apenas para Gallery)
                </label>
                <Input name="subtitle" placeholder="Ex: Paris, 2024" />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setImagePreview(null);
                  }}
                  disabled={loading || compressing}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={loading || compressing || !imagePreview}
                  className="bg-black text-white hover:bg-black/90"
                >
                  {loading ? "Adicionando..." : compressing ? "Processando..." : "Adicionar Foto"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {editingImage && (
        <Card className="border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Editar Foto</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Imagem Atual
                </label>
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50 mb-3">
                  <NextImage
                    src={editImagePreview || editingImage.imageUrl}
                    alt="Current image"
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="text-xs text-gray-500 mb-2">
                  Deixe em branco para manter a imagem atual, ou selecione uma nova imagem abaixo
                </p>

                <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-white p-6 transition-all duration-300 hover:border-gray-400 hover:bg-gray-50/50">
                  <div className="text-center">
                    <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">
                      Clique para alterar a imagem (opcional)
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditFileChange}
                    disabled={compressing}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />

                  {compressing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                      <div className="text-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black mx-auto"></div>
                        <p className="mt-2 text-sm font-medium text-gray-900">Processando...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Orientação
                  </label>
                  <Select name="orientation" defaultValue={editingImage.orientation}>
                    <SelectTrigger>
                      <SelectValue placeholder="Orientação" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait (Retrato)</SelectItem>
                      <SelectItem value="landscape">Landscape (Paisagem)</SelectItem>
                      <SelectItem value="square">Square (Quadrado)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Título (Opcional)
                </label>
                <Input name="title" defaultValue={editingImage.title || ""} placeholder="Ex: Vogue Editorial" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Subtítulo (Opcional)
                </label>
                <Input name="subtitle" defaultValue={editingImage.subtitle || ""} placeholder="Ex: Paris, 2024" />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingImage(null);
                    setEditImagePreview(null);
                  }}
                  disabled={loading || compressing}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={loading || compressing}
                  className="bg-black text-white hover:bg-black/90"
                >
                  {loading ? "Salvando..." : compressing ? "Processando..." : "Salvar Alterações"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        <Card className="border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Hero Section ({heroImages.length} fotos)
            </CardTitle>
            <p className="text-xs text-gray-500">
              Fotos animadas no topo da página inicial
            </p>
          </CardHeader>
          <CardContent>
            {heroImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ImageIcon className="h-12 w-12 text-gray-300" />
                <p className="mt-2 text-sm text-gray-500">Nenhuma foto no Hero ainda</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {heroImages.map((img) => (
                  <ImageCard
                    key={img.id}
                    image={img}
                    onDelete={handleDelete}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Gallery Section ({galleryImages.length} fotos)
            </CardTitle>
            <p className="text-xs text-gray-500">
              Galeria de fotos com títulos e descrições
            </p>
          </CardHeader>
          <CardContent>
            {galleryImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ImageIcon className="h-12 w-12 text-gray-300" />
                <p className="mt-2 text-sm text-gray-500">Nenhuma foto na Gallery ainda</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {galleryImages.map((img) => (
                  <GalleryImageCard
                    key={img.id}
                    image={img}
                    onDelete={handleDelete}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ImageCard({
  image,
  onDelete,
  onToggleStatus,
  onEdit,
}: {
  image: HomepageImageData;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (image: HomepageImageData) => void;
}) {
  return (
    <div className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
      <div className="relative aspect-[3/4] w-full">
        <NextImage
          src={image.imageUrl}
          alt="Homepage image"
          fill
          className="object-cover"
        />
        {!image.active && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="secondary">Inativo</Badge>
          </div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => onToggleStatus(image.id)}
          >
            {image.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => onEdit(image)}
          >
            <Edit className="h-4 w-4" />
          </Button>
        </div>
        <Button
          size="sm"
          variant="default"
          className="h-8 w-8 p-0 bg-red-600 hover:bg-red-700 text-white"
          onClick={() => onDelete(image.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function GalleryImageCard({
  image,
  onDelete,
  onToggleStatus,
  onEdit,
}: {
  image: HomepageImageData;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (image: HomepageImageData) => void;
}) {
  return (
    <Card className="overflow-hidden border-gray-200">
      <div className="relative aspect-[4/3] w-full">
        <NextImage
          src={image.imageUrl}
          alt={image.title || "Gallery image"}
          fill
          className="object-cover"
        />
        {!image.active && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="secondary">Inativo</Badge>
          </div>
        )}
      </div>
      <CardContent className="p-3">
        <div className="mb-2">
          {image.title && (
            <h3 className="font-semibold text-sm text-gray-900">{image.title}</h3>
          )}
          {image.subtitle && (
            <p className="text-xs text-gray-500">{image.subtitle}</p>
          )}
          {!image.title && !image.subtitle && (
            <p className="text-xs text-gray-400 italic">Sem título</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className="text-xs">
            {image.orientation}
          </Badge>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => onToggleStatus(image.id)}
            >
              {image.active ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => onEdit(image)}
            >
              <Edit className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
              onClick={() => onDelete(image.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
