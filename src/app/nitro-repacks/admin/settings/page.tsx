import { getStoreConfig } from "../actions";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nitro Repacks · Admin · Configurações",
};

export default async function AdminSettingsPage() {
  const config = await getStoreConfig();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Configurações da Loja</h1>
        <p className="text-sm text-muted-foreground">
          Personalize a aparência da loja, imagens de login e promoções.
        </p>
      </div>
      <SettingsForm initialConfig={config} />
    </div>
  );
}
