import Link from "next/link";
import { Instagram, Leaf } from "lucide-react";
import EwLogo from "./EwLogo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/">
            <EwLogo lightText />
          </Link>
          <p>Teman perjalanan untuk keeper yang peduli. Satwa sehat, informasi jujur, habitat yang tepat.</p>
        </div>
        <div className="footer-column">
          <strong>Jelajahi</strong>
          <Link href="/katalog">Katalog reptil</Link>
          <Link href="/care-guide">Care guide</Link>
          <Link href="/akun">Akun saya</Link>
        </div>
        <div className="footer-note">
          <span><Leaf size={17} /> Keeper first</span>
          <p>Kami hanya menampilkan hewan captive-bred dengan informasi perawatan dan asal-usul yang transparan.</p>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram EW Reptile House">
            <Instagram size={18} /> Ikuti cerita kami
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} EW Reptile House</span>
        <span>Rawat dengan ilmu. Pelihara dengan hati.</span>
      </div>
    </footer>
  );
}
