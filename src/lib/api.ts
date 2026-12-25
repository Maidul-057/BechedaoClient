import { authClient } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string> = {},
  ) {
    super(message);
  }
}

let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

/** Call after login and logout, so one person's token is never used for another. */
export function forgetToken() {
  cached = null;
  pending = null;
}

/** A page makes several calls at once. They all share one token request. */
async function getToken() {
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.token;
  const request = (pending ??= requestToken());
  try {
    return await request;
  } finally {
    if (pending === request) pending = null;
  }
}

async function requestToken() {
  const { data, error } = await authClient.token();
  if (!data?.token) {
    throw new ApiError(
      error?.status && error.status >= 500 ? 503 : 401,
      error?.status && error.status >= 500 ? "Could not check your login. Please try again." : "Please log in to continue.",
    );
  }
  const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  cached = { token: data.token, expiresAt: payload.exp * 1000 };
  return data.token;
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

async function send(path: string, { method = "GET", body }: Options, token?: string): Promise<Response> {
  const isFile = body instanceof Blob;
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { "Content-Type": isFile ? body.type : "application/json" }),
      },
      body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Could not reach Bechedaw.com. Check your connection and try again.");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message ?? "Something went wrong. Please try again.", data?.errors);
  }
  return response;
}

const read = async <T>(response: Response): Promise<T> =>
  response.status === 204 ? (undefined as T) : ((await response.json()) as T);

/** For endpoints anyone can call. */
export const publicApi = async <T>(path: string, options: Options = {}) => read<T>(await send(path, options));

async function sendWithToken(path: string, options: Options) {
  try {
    return await send(path, options, await getToken());
  } catch (error) {
    // The token may have just expired. Fetch a fresh one and try once more.
    if (!(error instanceof ApiError) || error.status !== 401 || !cached) throw error;
    forgetToken();
    return send(path, options, await getToken());
  }
}

/** For protected endpoints. Sends the Better Auth JWT. */
export const api = async <T>(path: string, options: Options = {}) => read<T>(await sendWithToken(path, options));

export const fetchDocument = async (path: string) =>
  (await sendWithToken(`${path.replace(/^\/api/, "")}/document`, {})).blob();

const MAX_SIDE = 1600;

/** Shrinks a photo in the browser, so uploads are quick on mobile data. */
export async function uploadImage(file: File, purpose: "public" | "document" = "public") {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new ApiError(400, "Please choose a JPG, PNG or WebP image.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ApiError(400, "That image could not be read. Try another one.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency, so give see-through areas a white background.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.84));
  if (!blob) throw new ApiError(400, "That image could not be read. Try another one.");
  const { url } = await api<{ url: string }>(`/uploads?purpose=${purpose}`, { method: "POST", body: blob });
  return url;
}

/** Builds a query string, leaving out empty values. */
export function qs(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
}
