"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-center gap-3">{children}</div>;
}

export function SearchField({ value, placeholder, onSearch }: { value: string; placeholder: string; onSearch: (text: string) => void }) {
  return (
    <form
      key={value}
      role="search"
      className="min-w-56 flex-1 sm:max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(String(new FormData(event.currentTarget).get("q")).trim());
      }}
    >
      <label className="input w-full">
        <Search className="size-4 shrink-0 text-muted" aria-hidden />
        <input type="search" name="q" defaultValue={value} placeholder={placeholder} aria-label={placeholder} maxLength={100} />
      </label>
    </form>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: (string | [value: string, label: string])[];
  /** Text for the empty choice. Leave out when a value is always set. */
  all?: string;
  onChange: (value: string) => void;
}

export function FilterSelect({ label, value, options, all, onChange }: SelectProps) {
  return (
    <select className="select w-auto capitalize" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {all && <option value="">{all}</option>}
      {options.map((option) => {
        const [key, text] = typeof option === "string" ? [option, option] : option;
        return (
          <option key={key} value={key}>
            {text}
          </option>
        );
      })}
    </select>
  );
}
