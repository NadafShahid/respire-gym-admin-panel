import { RESPIRE_LOGO_URL, STUDIO_BRANCHES } from '../data/studioData';

export default function Footer() {
  return (
    <footer className="border-t border-[#DDE9E0] bg-white py-16 text-sm text-[#4A6555]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Official Logo Column */}
          <div className="md:col-span-4">
            <a
              href="#top"
              aria-label="Respire Fitness — A Mahabal Group Venture"
              className="relative inline-flex h-20 w-[188px] items-center justify-center overflow-hidden rounded-xl border border-[#DDE9E0] bg-white"
            >
              <img
                src={RESPIRE_LOGO_URL}
                alt="Respire Fitness — A Mahabal Group Venture"
                className="h-[216px] w-[216px] max-w-none shrink-0 object-contain"
              />
            </a>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#4A6555]">
              Train hard, breathe easy. A Mahabal Group Venture serving Sangli, Miraj, and Kupwad
              since 2012.
            </p>
          </div>

          {/* Exact Sangli Branches */}
          {STUDIO_BRANCHES.map((branch) => (
            <div key={branch.id} className="md:col-span-4">
              <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#15803D]">
                {branch.name}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#183325]">{branch.address}</p>
              <p className="mt-2 text-xs text-[#4A6555]">
                Gym: {branch.gymHours} · {branch.acSchedule}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs">
                <a
                  href={`tel:+91${branch.phoneRaw}`}
                  className="font-mono font-semibold text-[#071A10] transition-colors hover:text-[#16A34A] tabular-nums"
                >
                  {branch.phoneDisplay}
                </a>
                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#15803D] transition-colors hover:text-[#071A10]"
                >
                  Directions
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#DCE9E0] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-7 text-xs font-medium"
          >
            <a href="#programs" className="transition-colors hover:text-[#16A34A]">
              Programs
            </a>
            <a href="#facility" className="transition-colors hover:text-[#16A34A]">
              Facility
            </a>
            <a href="#gallery" className="transition-colors hover:text-[#16A34A]">
              Gallery
            </a>
            <a href="#pricing" className="transition-colors hover:text-[#16A34A]">
              Pricing
            </a>
            <a href="#branches" className="transition-colors hover:text-[#16A34A]">
              Branches
            </a>
          </nav>

          <p className="text-xs text-[#5E7466]">
            &copy; {new Date().getFullYear()} Respire Fitness, Sangli · A Mahabal Group Venture.
          </p>
        </div>
      </div>
    </footer>
  );
}
