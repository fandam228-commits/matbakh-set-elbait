"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Instagram, Menu, Search, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { site } from "@/lib/data";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/categories", label: "التصنيفات" },
  { href: "/recipes", label: "الوصفات" },
  { href: "/videos", label: "الفيديوهات" },
  { href: "/about", label: "عن المطبخ" },
];

export function Header({ siteName = site.name, siteTagline = site.tagline }: { siteName?: string; siteTagline?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setMenuOpen(false);
    setSearchOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-beige">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-[72px] sm:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 group"
            onClick={() => setMenuOpen(false)}
          >
            <BrandMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <div className="min-w-0">
              <span className="block font-display font-extrabold text-lg sm:text-xl leading-tight text-espresso truncate">
                {siteName}
              </span>
              <span className="block text-[11px] sm:text-xs font-medium text-cocoa truncate">
                {siteTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-[15px] font-bold transition-colors ${
                    active
                      ? "bg-clay-soft text-clay"
                      : "text-espresso hover:text-clay hover:bg-cream-soft"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Search + Mobile Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center relative"
              role="search"
              aria-label="بحث سريع في الوصفات"
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="دوري على وصفة..."
                aria-label="دوري على وصفة"
                className="w-48 xl:w-56 h-11 pr-10 pl-3 rounded-xl bg-cream-card border border-beige text-sm text-espresso placeholder:text-cocoa/75 focus:border-clay focus:outline-none transition-colors"
              />
              <button
                type="submit"
                aria-label="ابحثي"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-clay hover:text-clay-dark rounded-lg"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`إنستجرام ${site.instagramHandle}`}
              className="w-11 h-11 rounded-xl border border-beige bg-cream-card flex items-center justify-center text-clay hover:border-clay transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>

            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="دوري على وصفة"
              aria-expanded={searchOpen}
              className="md:hidden w-11 h-11 rounded-xl border border-beige bg-cream-card flex items-center justify-center text-espresso hover:border-clay hover:text-clay transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              aria-label={menuOpen ? "اقفلي القائمة" : "افتحي القائمة"}
              aria-expanded={menuOpen}
              className="lg:hidden w-11 h-11 rounded-xl border border-beige bg-cream-card flex items-center justify-center text-espresso hover:border-clay hover:text-clay transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {searchOpen ? (
          <div className="md:hidden pb-4 pt-1 border-t border-beige/70">
            <form onSubmit={handleSearchSubmit} role="search" className="flex gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="دوري على وصفة أو مكوّن"
                aria-label="دوري على وصفة أو مكوّن"
                autoFocus
                className="flex-1 min-w-0 h-12 px-4 rounded-xl bg-cream-card border border-beige text-base text-espresso placeholder:text-cocoa/75 focus:border-clay focus:outline-none"
              />
              <button
                type="submit"
                className="h-12 px-5 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors shrink-0"
              >
                بحث
              </button>
            </form>
          </div>
        ) : null}

        {/* Mobile Slide-down Navigation */}
        {menuOpen ? (
          <nav
            aria-label="قائمة الموبايل"
            className="lg:hidden pb-4 pt-2 border-t border-beige/80 space-y-1.5"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 min-h-[46px] rounded-xl font-display font-bold text-base transition-colors ${
                    active
                      ? "bg-clay text-white"
                      : "bg-cream-card text-espresso border border-beige/70 hover:border-clay"
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <Link
              href="/search"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-xl bg-saffron-soft border border-saffron/40 text-espresso font-display font-bold text-base"
            >
              <Search className="w-4 h-4 text-clay" />
              <span>دوري على وصفة</span>
            </Link>
          </nav>
        ) : null}
      </div>
    </header>
  );
}