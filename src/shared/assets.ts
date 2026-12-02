/**
 * Turn a /public path from site.config.ts (e.g. "/covers/shop.jpg") into a URL that also works
 * when the site is served from a sub-folder (e.g. GitHub Pages: username.github.io/repo-name/).
 * Full URLs ("https://…") and data URLs are returned unchanged.
 */
export function publicUrl(path: string): string {
  if (/^(https?:|data:|blob:)|^\/\//.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
