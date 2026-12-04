// The verified public domain is deliberately independent of deployment URLs.
export const siteUrl = 'https://www.buyandselllasers.com';
export const siteName = 'Buy & Sell Lasers';
export const contactEmail = 'contact@buyandselllasers.com';
export function canonicalPath(path: string) {
  const clean = path.split(/[?#]/)[0];
  return clean === '/' ? '/' : '/' + clean.replace(/^\/+|\/+$/g, '');
}
export function absoluteUrl(path = '/') { return new URL(canonicalPath(path), siteUrl).toString(); }
export function assetUrl(path: string) { return new URL(path, siteUrl).toString(); }
export function jsonLd(value: unknown) { return JSON.stringify(value).replace(/</g, '\\u003c'); }
export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric',timeZone:'Europe/London'});
}
