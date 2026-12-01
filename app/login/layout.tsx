import type { Metadata } from "next";

// The login page is client-rendered, so its metadata lives here
export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
