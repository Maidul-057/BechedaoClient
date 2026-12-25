/** lucide no longer ships brand marks, so the three we need are drawn here. */
const ICONS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    path: "M13.500 21v-8h2.700l.4-3.100h-3.100V7.900c0-.9.25-1.500 1.550-1.500h1.650V3.600a22 22 0 0 0-2.400-.12c-2.400 0-4 1.450-4 4.100v2.320H7.600V13h2.700v8z",
  },
  {
    name: "X",
    href: "https://x.com/",
    path: "M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/",
    path: "M22.500 7.200a2.800 2.800 0 0 0-1.950-1.950C18.800 4.800 12 4.800 12 4.800s-6.800 0-8.550.45A2.800 2.800 0 0 0 1.500 7.200 29 29 0 0 0 1.050 12c0 1.650.15 3.300.45 4.800a2.800 2.800 0 0 0 1.950 1.950c1.750.45 8.550.45 8.550.45s6.800 0 8.550-.45a2.800 2.800 0 0 0 1.950-1.950c.3-1.500.45-3.150.45-4.800s-.15-3.300-.45-4.800zM9.800 15.300V8.700l5.700 3.300z",
  },
];

export function SocialLinks() {
  return (
    <ul className="flex gap-2">
      {ICONS.map((icon) => (
        <li key={icon.name}>
          <a
            href={icon.href}
            target="_blank"
            rel="noreferrer"
            aria-label={icon.name}
            className="grid size-10 place-items-center rounded-field bg-white/10 transition-colors hover:bg-secondary hover:text-secondary-content"
          >
            <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
              <path d={icon.path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
