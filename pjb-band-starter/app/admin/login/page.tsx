import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Administrator sign in | Prophet Jeremiah Band",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <Link href="/" className="admin-login-brand">
          <Image src="/images/pjb-logo.png" alt="PJB logo" width={52} height={56} />
          <span><strong>PROPHET JEREMIAH BAND</strong><small>CONTENT MANAGEMENT</small></span>
        </Link>
        <h1>Administrator sign in</h1>
        <p className="admin-login-sub">Sign in with an approved administrator account to manage the website.</p>
        <LoginForm />
        <Link href="/" className="admin-login-back">← Back to website</Link>
      </div>
    </main>
  );
}