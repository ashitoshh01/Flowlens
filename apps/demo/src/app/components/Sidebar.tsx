"use client";

export default function Sidebar() {
  const links = [
    { icon: "📊", label: "Overview", href: "/dashboard" },
    { icon: "👥", label: "Users", href: "/dashboard" },
    { icon: "⚙️", label: "Settings", href: "/dashboard" },
    { icon: "🏠", label: "Home", href: "/" },
    { icon: "🔐", label: "Login", href: "/login" },
  ];

  return (
    <aside
      data-flowlens-component="Sidebar"
      data-flowlens-file="src/app/components/Sidebar.tsx"
      className="sidebar"
    >
      <div className="sidebar-title">Navigation</div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="sidebar-link"
            id={`sidebar-${link.label.toLowerCase()}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            {link.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
