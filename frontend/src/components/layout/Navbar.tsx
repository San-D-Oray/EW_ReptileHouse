"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import EwLogo from "./EwLogo";

const links = [
  { href: "/katalog", label: "Katalog" },
  { href: "/perlengkapan", label: "Perlengkapan" },
  { href: "/care-guide", label: "Care guide" },
  { href: "/#tentang", label: "Tentang kami" }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, signOut } = useAuthStore();
  const { items } = useCartStore();

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Navigasi utama">
        <Link className="brand" href="/" onClick={() => setMenuOpen(false)}>
          <EwLogo />
        </Link>
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <div className={`nav-content ${menuOpen ? "nav-content-open" : ""}`}>
          <div className="nav-links">
            {links.map((link) => (
              <Link
                key={link.href}
                className={pathname === link.href ? "nav-link nav-link-active" : "nav-link"}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            <Link className="cart-link" href="/cart" aria-label={`Keranjang, ${items.length} produk`}>
              <ShoppingBag size={18} />
              <span>Keranjang</span>
              {items.length > 0 && <span className="cart-count">{items.reduce((count, item) => count + item.quantity, 0)}</span>}
            </Link>
            {user ? (
              <>
                <Link className="nav-account" href={user.role === "ADMIN" ? "/admin" : "/akun"}>
                  {user.name.split(" ")[0]}
                </Link>
                <button
                  className="button button-outline button-small"
                  type="button"
                  onClick={signOut}
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link className="button button-dark button-small nav-login" href="/auth/login">
                Masuk <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
