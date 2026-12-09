import type { Metadata } from "next";
import { AuthPage, safeNext } from "@/components/auth/auth-page";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <AuthPage mode="login" next={safeNext(next)} />;
}
