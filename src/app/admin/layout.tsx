"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { fetchAdminMe } from "@/lib/api";
import { AdminUser } from "@/types";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetchAdminMe()
      .then((res) => {
        if (active) {
          setAdmin(res.admin);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          router.replace("/admin/login");
        }
      });

    return () => {
      active = false;
    };
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-2 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
          <span className="text-sm">Loading admin studio...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white lg:flex">
      <AdminSidebar admin={admin} />
      <main className="min-w-0 flex-1 bg-slate-50/50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
