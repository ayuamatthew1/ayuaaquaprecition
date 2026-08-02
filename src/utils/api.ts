export function getApiUrl(path: string) {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    throw new Error("EXPO_PUBLIC_API_URL is required for API requests.");
  }

  // Ensure path starts with a single forward slash
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  return `${baseUrl}${cleanPath}`;
}
