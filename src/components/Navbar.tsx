import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESPIRE_LOGO_URL } from '../data/studioData';

interface NavbarProps {
  onEnquireClick: () => void;
}

const NAV_LINKS = [
  { href: '#programs', label: 'Programs' },
  { href: '#facility', label: 'Facility' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#branches', label: 'Branches' },
];

export default function Navbar({ onEnquireClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#DDE9E0] bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Official Respire Fitness (A Mahabal Group Venture) Logo */}
        <a
          href="#top"
          aria-label="Respire Fitness — A Mahabal Group Venture"
          className="relative flex h-14 w-[162px] items-center justify-center overflow-hidden bg-white shrink-0"
        >
          <img
            src={RESPIRE_LOGO_URL}
            alt="Respire Fitness — A Mahabal Group Venture"
            className="h-[158px] w-[158px] max-w-none shrink-0 object-contain"
          />
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.01em] text-[#355040]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 transition-colors hover:text-[#16A34A] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/login"
            className="hidden sm:inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#D4E4D9] px-4 py-2 text-xs font-semibold tracking-wide text-[#355040] transition-colors hover:border-[#16A34A] hover:text-[#16A34A] whitespace-nowrap shrink-0"
          >
            Portal
          </a>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onEnquireClick();
            }}
            className="hidden sm:inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#16A34A] px-5 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_2px_10px_rgba(22,163,74,0.22)] transition-colors hover:bg-[#15803D] whitespace-nowrap shrink-0"
          >
            Join Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4E4D9] text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#16A34A] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#DDE9E0] bg-white px-5 py-4 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium text-[#183325] transition-colors hover:text-[#16A34A]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center text-base font-medium text-[#183325] transition-colors hover:text-[#16A34A]"
            >
              Staff Portal
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnquireClick();
              }}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              Join Now
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
