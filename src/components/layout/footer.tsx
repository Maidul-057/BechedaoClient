import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";
import { SocialLinks } from "./social-icons";

const GROUPS = [
  {
    title: "Marketplace",
    links: [
      ["/listings", "Browse Listings"],
      ["/categories", "Categories"],
      ["/become-seller", "Start Selling"],
    ],
  },
  {
    title: "Company",
    links: [
      ["/about", "About Us"],
      ["/contact", "Contact"],
      ["/terms", "Terms"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20">
      <div className="awning" aria-hidden />
      <div className="-mt-7 bg-neutral pt-7 text-neutral-content">
        <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_0.7fr_1.2fr]">
          <div className="space-y-4">
            <Logo light />
            <p className="max-w-xs text-neutral-content/75">
              A community marketplace for pre-owned goods. Give what you own a second life and find what you need for less.
            </p>
            <SocialLinks />
          </div>
          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="mb-4 text-lg">{group.title}</h2>
              <ul className="space-y-2.5">
                {group.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-neutral-content/75 hover:text-secondary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="space-y-5">
            <NewsletterForm />
            <ul className="space-y-2 text-sm text-neutral-content/75">
              <li className="flex items-center gap-2">
                <Mail className="size-4" aria-hidden /> support@bechedaw.com
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4" aria-hidden /> +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4" aria-hidden /> Dhaka, Bangladesh
              </li>
            </ul>
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-sm text-neutral-content/70">
          © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
