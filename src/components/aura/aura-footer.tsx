import Link from 'next/link';
import { Coffee } from 'lucide-react';

const EXPLORE_LINKS = [
  { name: 'Menu', href: '/menu' },
  { name: 'About', href: '/about' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Contact Us', href: '/contact' },
];

const LEGAL_LINKS = [
  { name: 'Privacy Policy', href: '/about' },
  { name: 'Terms of Service', href: '/about' },
];

/** Shared light footer from the "Aura Cafe — Brewing Moments" design. */
export function AuraFooter() {
  return (
    <footer className="border-t border-[#e8e4dd] bg-[#f0ede9]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-between gap-10 px-5 py-14 text-center md:flex-row md:items-start md:px-16 md:text-left">
        <div className="max-w-xs">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4b3621] text-[#efe0cd]">
              <Coffee className="h-5 w-5" />
            </span>
            <span className="aura-display text-2xl font-bold tracking-tight text-[#33210d]">
              Aura Cafe
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-[#4e453d]">
            Brewing Moments, One Cup at a Time. A sanctuary for coffee lovers
            and gourmet dining.
          </p>
        </div>

        <div className="flex gap-16">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#33210d]">
              Explore
            </h3>
            <ul className="mt-4 space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#4e453d] transition hover:text-[#33210d]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#33210d]">
              Legal
            </h3>
            <ul className="mt-4 space-y-3">
              {LEGAL_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#4e453d] transition hover:text-[#33210d]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-[#e8e4dd] py-5 text-center text-xs text-[#7a7065]">
        © {new Date().getFullYear()} Aura Cafe. All rights reserved.
      </div>
    </footer>
  );
}
