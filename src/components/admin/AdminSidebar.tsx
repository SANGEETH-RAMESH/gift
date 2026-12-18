"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  QrCode,
  PlusCircle,
  LogOut,
  Gift,
  Menu,
  X,
} from "lucide-react";
import { adminLogout } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AdminUser } from "@/types";
import { Button } from "@/components/ui/button";

interface AdminSidebarProps {
  admin: AdminUser;
}

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/challenges", label: "QR Challenges", icon: QrCode, exact: false },
  {
    href: "/admin/challenges/new",
    label: "Create Challenge",
    icon: PlusCircle,
    exact: true,
  },
];

export function AdminSidebar({ admin }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await adminLogout();
    router.replace("/admin/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div className="space-y-6">
        <Link
          href="/admin"
          className="flex items-center gap-3 px-2"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white shadow-sm">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Secret Santa</p>
            <p className="text-xs text-slate-500">Admin Studio</p>
          </div>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href ||
                (pathname.startsWith(`${item.href}/`) &&
                  pathname !== "/admin/challenges/new");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    isActive ? "text-emerald-700" : "text-slate-400"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
          <p className="truncate text-sm font-semibold text-slate-800">
            {admin.name}
          </p>
          <p className="truncate text-xs text-slate-500">{admin.email}</p>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 text-slate-600 hover:text-red-600"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white">
            <Gift className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-slate-900">
            Secret Santa Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 w-64 border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
    </>
  );
}
