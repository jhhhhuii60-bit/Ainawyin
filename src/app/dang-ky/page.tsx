import type { Metadata } from "next";
import { AuthPage, safeNext } from "@/components/auth/auth-page";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đăng ký tài khoản" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <AuthPage mode="register" next={safeNext(next)} />;
}
