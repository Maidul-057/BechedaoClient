import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./api";

/** Puts the API's validation messages next to the matching fields. */
export function showApiErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, prefix = "") {
  if (!(error instanceof ApiError)) return;
  for (const [key, message] of Object.entries(error.errors)) setError(key.replace(prefix, "") as Path<T>, { message });
}
