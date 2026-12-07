import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getAdminData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrator | Prophet Jeremiah Band",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const data = await getAdminData();
  return <AdminDashboard data={data} />;
}