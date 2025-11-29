"use client";

import * as React from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { updateStoreConfig } from "../actions";
import { toast } from "sonner";

type StoreConfig = {
    id: string;
    key: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaText: string;
    heroCtaLink: string;
    heroImage: string | null;
    flashSaleTitle: string;
    flashSaleSubtitle: string;
    flashSaleSubtitle: string;
    flashSaleEndTime: Date | null;
    flashSaleImage: string | null;
    flashSaleProductLink: string;
    loginImage: string | null;
    registerImage: string | null;
};

async function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function ImageUpload({
    label,
    currentImage,
    onImageChange
}: {
    label: string;
    currentImage: string | null;
    onImageChange: (dataUrl: string | null) => void;
}) {
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const dataUrl = await fileToDataUrl(e.target.files[0]);
            onImageChange(dataUrl);
        }
    };

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">{label}</label>
            <div className="flex items-start gap-4">
                <div className="relative aspect-video w-40 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    {currentImage ? (
                        <>
                            <Image
                                src={currentImage}
                                alt={label}
                                fill
                                className="object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => onImageChange(null)}
                                className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </>
                    ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                            <Upload className="h-6 w-6" />
                        </div>
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => inputRef.current?.click()}
                    >
                        Alterar imagem
                    </Button>
                    <p className="text-xs text-muted-foreground">
                        Recomendado: 1920x1080px (JPG, PNG)
                    </p>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </div>
            </div>
        </div>
    );
}

export default function SettingsForm({ initialConfig }: { initialConfig: StoreConfig | null }) {
    const [loading, setLoading] = React.useState(false);
    const [heroImage, setHeroImage] = React.useState<string | null>(initialConfig?.heroImage || null);
    const [flashSaleImage, setFlashSaleImage] = React.useState<string | null>(initialConfig?.flashSaleImage || null);
    const [loginImage, setLoginImage] = React.useState<string | null>(initialConfig?.loginImage || null);
    const [registerImage, setRegisterImage] = React.useState<string | null>(initialConfig?.registerImage || null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            heroTitle: formData.get("heroTitle"),
            heroSubtitle: formData.get("heroSubtitle"),
            heroCtaText: formData.get("heroCtaText"),
            heroCtaLink: formData.get("heroCtaLink"),
            heroImage,
            flashSaleTitle: formData.get("flashSaleTitle"),
            flashSaleSubtitle: formData.get("flashSaleSubtitle"),
            flashSaleEndTime: formData.get("flashSaleEndTime"),
            flashSaleProductLink: formData.get("flashSaleProductLink"),
            flashSaleImage,
            loginImage,
            registerImage,
        };

        try {
            const result = await updateStoreConfig(data);
            if (result.ok) {
                toast.success("Configurações salvas com sucesso!");
            } else {
                toast.error("Erro ao salvar configurações: " + result.error);
            }
        } catch (error) {
            toast.error("Erro inesperado ao salvar.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
            <div className="grid gap-6 md:grid-cols-2">
                {/* Auth Settings */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Autenticação & Login</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <ImageUpload
                                label="Imagem da Tela de Login"
                                currentImage={loginImage}
                                onImageChange={setLoginImage}
                            />
                            <ImageUpload
                                label="Imagem da Tela de Registro"
                                currentImage={registerImage}
                                onImageChange={setRegisterImage}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Hero Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Hero Section (Home)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Título Principal</label>
                            <Input name="heroTitle" defaultValue={initialConfig?.heroTitle} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Subtítulo</label>
                            <Textarea name="heroSubtitle" defaultValue={initialConfig?.heroSubtitle} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Texto do Botão</label>
                                <Input name="heroCtaText" defaultValue={initialConfig?.heroCtaText} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Link do Botão</label>
                                <Input name="heroCtaLink" defaultValue={initialConfig?.heroCtaLink} />
                            </div>
                        </div>
                        <ImageUpload
                            label="Imagem de Fundo"
                            currentImage={heroImage}
                            onImageChange={setHeroImage}
                        />
                    </CardContent>
                </Card>

                {/* Flash Sale Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Flash Sale Section</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Título</label>
                            <Input name="flashSaleTitle" defaultValue={initialConfig?.flashSaleTitle} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descrição</label>
                            <Textarea name="flashSaleSubtitle" defaultValue={initialConfig?.flashSaleSubtitle} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Data de Término</label>
                            <Input
                                type="datetime-local"
                                name="flashSaleEndTime"
                                defaultValue={initialConfig?.flashSaleEndTime ? new Date(initialConfig.flashSaleEndTime).toISOString().slice(0, 16) : ""}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Link do Produto</label>
                            <Input name="flashSaleProductLink" defaultValue={initialConfig?.flashSaleProductLink} />
                        </div>
                        <ImageUpload
                            label="Imagem do Produto"
                            currentImage={flashSaleImage}
                            onImageChange={setFlashSaleImage}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={loading} className="bg-black text-white hover:bg-black/90">
                    {loading ? "Salvando..." : "Salvar Alterações"}
                </Button>
            </div>
        </form>
    );
}
