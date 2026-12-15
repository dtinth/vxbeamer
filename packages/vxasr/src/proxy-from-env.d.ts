// proxy-from-env 2.x ships no type declarations.
declare module "proxy-from-env" {
  /** The proxy URL to use for `url`, or an empty string for a direct connection. */
  export function getProxyForUrl(url: string | URL): string;
}
