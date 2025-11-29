"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updatePersonalInfo, type PersonalInfoData } from "./actions";

type PersonalInfoViewProps = {
  initialData: PersonalInfoData | null;
};

export default function PersonalInfoView({ initialData }: PersonalInfoViewProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await updatePersonalInfo(formData);

    if (result.success) {
      setMessage({ type: "success", text: "Informações atualizadas com sucesso!" });
    } else {
      setMessage({ type: "error", text: result.error || "Erro ao atualizar" });
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900">Informações Pessoais</h1>
        <p className="text-xs text-gray-500">
          Gerencie as informações exibidas na homepage do portfólio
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
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-lg font-semibold">Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
                Nome Completo *
              </label>
              <Input
                id="name"
                name="name"
                defaultValue={initialData?.name || ""}
                placeholder="Ex: Taylor Vinicius"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-gray-700">
                Descrição / Bio
              </label>
              <Textarea
                id="description"
                name="description"
                defaultValue={initialData?.description || ""}
                placeholder="Ex: Professional model based in São Paulo"
                className="min-h-[100px]"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-lg font-semibold">Medidas e Características</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="hairColor" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Cor do Cabelo (Hair Color)
                </label>
                <Input
                  id="hairColor"
                  name="hairColor"
                  defaultValue={initialData?.hairColor || ""}
                  placeholder="Ex: Blonde"
                />
              </div>

              <div>
                <label htmlFor="eyes" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Olhos (Eyes)
                </label>
                <Input
                  id="eyes"
                  name="eyes"
                  defaultValue={initialData?.eyes || ""}
                  placeholder="Ex: Blue"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="height" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Altura (Height) - cm
                </label>
                <Input
                  id="height"
                  name="height"
                  defaultValue={initialData?.height || ""}
                  placeholder="Ex: 188"
                />
              </div>

              <div>
                <label htmlFor="shoeSize" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Calçado (Shoe Size)
                </label>
                <Input
                  id="shoeSize"
                  name="shoeSize"
                  defaultValue={initialData?.shoeSize || ""}
                  placeholder="Ex: 42"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="bust" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Bust - cm
                </label>
                <Input
                  id="bust"
                  name="bust"
                  defaultValue={initialData?.bust || ""}
                  placeholder="Ex: 94"
                />
              </div>

              <div>
                <label htmlFor="waist" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Waist - cm
                </label>
                <Input
                  id="waist"
                  name="waist"
                  defaultValue={initialData?.waist || ""}
                  placeholder="Ex: 73"
                />
              </div>

              <div>
                <label htmlFor="hips" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Hips - cm
                </label>
                <Input
                  id="hips"
                  name="hips"
                  defaultValue={initialData?.hips || ""}
                  placeholder="Ex: 93"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            className="border-2 border-gray-300 hover:bg-gray-100"
            onClick={() => window.location.reload()}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading} className="bg-black text-white hover:bg-black/90">
            {loading ? "Salvando..." : "Salvar Informações"}
          </Button>
        </div>
      </form>
    </div>
  );
}
