"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";

export function PasswordInput(props: ComponentProps<"input">) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={isVisible ? "text" : "password"} className="input w-full pr-12" />
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square absolute top-1/2 right-1.5 z-10 -translate-y-1/2"
        aria-label={isVisible ? "Hide password" : "Show password"}
        onClick={() => setIsVisible(!isVisible)}
      >
        <Icon className="size-4" aria-hidden />
      </button>
    </div>
  );
}
