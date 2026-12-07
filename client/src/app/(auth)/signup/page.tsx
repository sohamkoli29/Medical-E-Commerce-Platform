import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";
import { safeNext } from "@/lib/redirect";

export const metadata: Metadata = { title: "Create account" };

interface Props {
  searchParams: Promise<{ next?: string }>;
}

export default async function SignupPage({ searchParams }: Props) {
  const { next } = await searchParams;
  return <SignupForm next={safeNext(next)} />;
}
