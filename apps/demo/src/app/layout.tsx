import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlowLens Demo",
  description: "Demo application for FlowLens live UI monitoring",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        data-flowlens-component="RootLayout"
        data-flowlens-file="src/app/layout.tsx"
      >
        <nav
          data-flowlens-component="NavBar"
          data-flowlens-file="src/app/layout.tsx"
          className="navbar"
        >
          <div className="navbar-brand">
            <span className="brand-icon">🔍</span>
            <span className="brand-text">FlowLens Demo</span>
          </div>
          <div className="navbar-links">
            <a href="/" className="nav-link">Home</a>
            <a href="/login" className="nav-link">Login</a>
            <a href="/dashboard" className="nav-link">Dashboard</a>
          </div>
        </nav>
        <main className="main-content">{children}</main>
      </body>
    </html>
  );
}
