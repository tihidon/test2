/**
 * Restrict RFC7591 registration to ChatGPT callbacks. This is a client
 * allowlist, not user authentication: OAuth login, consent, PKCE and
 * a pre-approved D1 agent mapping are independently required.
 */
export function isChatGPTCallbackRegistration(clientMetadata) {
  const uris = clientMetadata?.redirect_uris;
  if (!Array.isArray(uris) || uris.length < 1 || uris.length > 3) return false;
  return uris.every(uri => {
    if (typeof uri !== "string" || uri.length > 512) return false;
    try {
      const url = new URL(uri);
      if (url.protocol !== "https:" || url.hostname !== "chatgpt.com" ||
          url.port || url.username || url.password || url.search || url.hash) return false;
      return url.pathname === "/connector_platform_oauth_redirect" ||
        /^\/connector\/oauth\/[A-Za-z0-9_-]{8,256}$/.test(url.pathname);
    } catch {
      return false;
    }
  });
}
