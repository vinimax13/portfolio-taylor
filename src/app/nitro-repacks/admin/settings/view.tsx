"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { updateStoreConfig, type StoreConfigData } from "./actions";
import Image from "next/image";

type SettingsViewProps = {
  initialConfig: StoreConfigData;
};

export default function SettingsView({ initialConfig }: SettingsViewProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [heroImagePreview, setHeroImagePreview] = useState<string | null>(initialConfig.heroImage);
  const [flashSaleImagePreview, setFlashSaleImagePreview] = useState<string | null>(
    initialConfig.flashSaleImage
  );

  const handleImageUpload = async (
    file: File,
    setPreview: (url: string) => void
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreview(base64String);
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);

    // Handle image uploads
    const heroImageFile = formData.get("heroImageFile") as File;
    const flashSaleImageFile = formData.get("flashSaleImageFile") as File;

    if (heroImageFile && heroImageFile.size > 0) {
      const base64 = await handleImageUpload(heroImageFile, setHeroImagePreview);
      formData.set("heroImage", base64);
    } else {
      formData.set("heroImage", heroImagePreview || "");
    }

    if (flashSaleImageFile && flashSaleImageFile.size > 0) {
      const base64 = await handleImageUpload(flashSaleImageFile, setFlashSaleImagePreview);
      formData.set("flashSaleImage", base64);
    } else {
      formData.set("flashSaleImage", flashSaleImagePreview || "");
    }

    const result = await updateStoreConfig(formData);

    if (result.success) {
      setMessage({ type: "success", text: "Configurações salvas com sucesso!" });
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao salvar" });
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900">Configurações da Loja</h1>
        <p className="text-xs text-gray-500">
          Gerencie banners, promoções e textos exibidos na página principal
        </p>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Hero Section */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Banner Principal (Hero)</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Título Principal
              </label>
              <Input
                name="heroTitle"
                defaultValue={initialConfig.heroTitle}
                placeholder="Ex: Coleção Winter Drop com sizing premium"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Subtítulo
              </label>
              <Input
                name="heroSubtitle"
                defaultValue={initialConfig.heroSubtitle}
                placeholder="Ex: Peças em algodão pesado..."
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Texto do Botão
                </label>
                <Input
                  name="heroCtaText"
                  defaultValue={initialConfig.heroCtaText}
                  placeholder="Ex: Ver novidades"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Link do Botão
                </label>
                <Input
                  name="heroCtaLink"
                  defaultValue={initialConfig.heroCtaLink}
                  placeholder="Ex: /nitro-repacks/products"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Imagem do Banner
              </label>
              <input
                type="file"
                name="heroImageFile"
                accept="image/*"
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-black/90"
              />
              {heroImagePreview && (
                <div className="mt-3 relative h-40 w-full overflow-hidden rounded-lg border border-gray-200">
                  <Image
                    src={heroImagePreview}
                    alt="Hero preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Flash Sale Section */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Promoção Flash Sale</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Título da Promoção
              </label>
              <Input
                name="flashSaleTitle"
                defaultValue={initialConfig.flashSaleTitle}
                placeholder="Ex: Don't Miss Out!"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Descrição da Promoção
              </label>
              <Input
                name="flashSaleSubtitle"
                defaultValue={initialConfig.flashSaleSubtitle}
                placeholder="Ex: Limited time offer..."
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Data/Hora de Término
              </label>
              <Input
                type="datetime-local"
                name="flashSaleEndTime"
                defaultValue={
                  initialConfig.flashSaleEndTime
                    ? new Date(initialConfig.flashSaleEndTime).toISOString().slice(0, 16)
                    : ""
                }
              />
              <p className="mt-1 text-xs text-gray-500">
                Deixe vazio para não mostrar countdown
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Link do Produto em Promoção
              </label>
              <Input
                name="flashSaleProductLink"
                defaultValue={initialConfig.flashSaleProductLink}
                placeholder="Ex: /nitro-repacks/products/123"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Imagem da Promoção
              </label>
              <input
                type="file"
                name="flashSaleImageFile"
                accept="image/*"
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-black/90"
              />
              {flashSaleImagePreview && (
                <div className="mt-3 relative h-40 w-full overflow-hidden rounded-lg border border-gray-200">
                  <Image
                    src={flashSaleImagePreview}
                    alt="Flash sale preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.location.reload()}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading} className="bg-black text-white hover:bg-black/90">
            {loading ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </form>
    </div>
  );
}
