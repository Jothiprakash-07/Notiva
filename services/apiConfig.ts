const hostLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const localSuffix = /(?:^|\.)(?:localhost|local|internal|lan|home\.arpa)$/i;

function getApiBaseUrl(configuredUrl: string | undefined, development: boolean): string {
  const value = configuredUrl?.trim() || (development ? "http://192.168.1.239:5000" : "");
  if (!value) throw new Error("EXPO_PUBLIC_API_URL is required for release builds.");

  // Match the supported API URL shape consistently on React Native and web.
  const match = /^(https?):\/\/([a-z0-9.-]+)(?::(\d+))?(\/[^\s?#\\]*)?$/i.exec(value);
  const labels = match?.[2].split(".") ?? [];
  if (!match || !labels.every(label => hostLabel.test(label)) ||
      (match[3] && (Number(match[3]) < 1 || Number(match[3]) > 65535))) {
    throw new Error("EXPO_PUBLIC_API_URL must be an HTTP(S) API base URL without credentials, a query or a fragment.");
  }

  // Release endpoints use DNS names. Reject IP literals and numeric aliases.
  if (!development && (match[1].toLowerCase() !== "https" || labels.length < 2 ||
      !/^[a-z]/i.test(labels[labels.length - 1]) || localSuffix.test(match[2]))) {
    throw new Error("EXPO_PUBLIC_API_URL must use HTTPS with a public DNS hostname for release builds.");
  }

  return value.replace(/\/+$/, "");
}

export const API_BASE_URL = getApiBaseUrl(
  process.env.EXPO_PUBLIC_API_URL,
  typeof __DEV__ !== "undefined" && __DEV__,
);

