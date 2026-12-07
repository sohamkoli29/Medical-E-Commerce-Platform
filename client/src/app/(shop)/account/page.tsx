import type { Metadata } from "next";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = { title: "Your profile" };

export default function AccountPage() {
  return <ProfileForm />;
}
