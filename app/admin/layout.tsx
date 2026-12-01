"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./adminLayout.module.css";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Briefcase,
  FileText,
  MessageSquare,
  LogOut,
  Building,
  FolderOpen,
  User,
  Menu,
  X,
} from "lucide-react";
import AdminAuthWrapper from "@/components/admin/AdminAuthWrapper";
import { AuthService } from "@/lib/utils/auth-client";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const navItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Media", href: "/admin/media", icon: FolderOpen },
    { name: "Banners", href: "/admin/banners", icon: ImageIcon },
    { name: "Packages", href: "/admin/packages", icon: Briefcase },
    { name: "Hotels", href: "/admin/hotels", icon: Building },
    { name: "Blogs", href: "/admin/blogs", icon: FileText },
    { name: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
    { name: "Careers", href: "/admin/careers", icon: Briefcase },
    { name: "Profile", href: "/admin/profile", icon: User },
  ];

  async function handleLogout() {
    await AuthService.logout();
  }

  // Don't show sidebar on login page
  if (pathname === "/admin/login") {
    return <AdminAuthWrapper>{children}</AdminAuthWrapper>;
  }

  return (
    <AdminAuthWrapper>
      <div className={styles.container}>
        {/* Mobile Menu Button - Only visible on small screens */}
        <button
          type="button"
          className={styles.mobileMenuButton}
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        {/* Overlay - Click to close sidebar */}
        {isSidebarOpen && (
          <div
            className={styles.mobileOverlay}
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ""}`}>
          <button
            type="button"
            className={styles.mobileCloseButton}
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>

          <div className={styles.logo}>Keshari Travels Admin</div>
          <nav className={styles.nav}>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${isActive ? styles.active : ""}`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <item.icon size={20} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto p-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className={`${styles.navLink} w-full text-left text-red-400 hover:bg-red-900/20`}
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
          <div className="p-4 pt-0 text-xs text-gray-500 text-center">
            Powered by{" "}
            <a
              href="https://www.techservenexus.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-300 transition-colors"
            >
              Techserve Nexus
            </a>
          </div>
        </aside>

        <main className={styles.content}>{children}</main>
      </div>
    </AdminAuthWrapper>
  );
}
