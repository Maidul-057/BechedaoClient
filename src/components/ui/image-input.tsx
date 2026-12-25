"use client";

import { Upload } from "lucide-react";
import { useEffect, useMemo, type ReactNode } from "react";

interface Props {
  id?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  /** Shown until a new file is picked. */
  current?: ReactNode;
  round?: boolean;
  children?: ReactNode;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Picks one image and previews it. The parent uploads it when the form is submitted. */
export function ImageInput({ file, onChange, current, round, children, ...input }: Props) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  return (
    <div className="flex items-center gap-4">
      <span
        className={`grid size-18 shrink-0 place-items-center overflow-hidden border border-base-300 bg-base-200 ${round ? "rounded-full" : "rounded-field"}`}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of a file that is not uploaded yet
          <img src={preview} alt="Preview" className="size-full object-cover" />
        ) : (
          (current ?? <Upload className="size-6 text-muted" aria-hidden />)
        )}
      </span>
      <div className="min-w-0 flex-1">
        <input
          {...input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="file-input w-full"
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
        {children}
      </div>
    </div>
  );
}
