import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact" };

const DETAILS = [
  { icon: Mail, label: "support@bechedaw.com" },
  { icon: Phone, label: "+880 1700-000000" },
  { icon: MapPin, label: "Dhaka, Bangladesh" },
  { icon: Clock, label: "Saturday to Thursday, 10am to 7pm" },
];

export default function ContactPage() {
  return (
    <div className="shell grid items-start gap-10 py-12 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <h1 className="text-5xl">Talk to us</h1>
        <p className="mt-4 text-lg text-muted">
          Problem with an order, a question about selling, or something that looks wrong? Send a message and our admin team will read it.
        </p>
        <ul className="mt-8 space-y-4">
          {DETAILS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3">
              <Icon className="size-5 text-primary" aria-hidden /> {label}
            </li>
          ))}
        </ul>
      </div>
      <ContactForm />
    </div>
  );
}
