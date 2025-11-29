import PersonalInfoView from "./view";
import { getPersonalInfo } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nitro Repacks · Admin · Informações Pessoais",
};

export default async function PersonalInfoPage() {
  const personalInfo = await getPersonalInfo();

  return <PersonalInfoView initialData={personalInfo} />;
}
