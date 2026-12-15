/**
 * Outbound proxy support, read from the standard environment variables:
 * `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` (either case), plus `ALL_PROXY`
 * for the WebSocket side. Proxy URLs can be `http://`, `https://`,
 * `socks5://` (DNS resolved locally), `socks5h://` (DNS resolved by the
 * proxy) or `socks4://`.
 *
 * Node's built-in proxy support covers `fetch` but not the `ws` package, so
 * there are two halves: {@link useProxyFromEnv} for `fetch`, and
 * {@link proxyAgentFor}, which every WebSocket and Node-agent client here
 * passes as its `agent`.
 */
import http, { type Agent } from "node:http";
import { HttpsProxyAgent } from "https-proxy-agent";
import { getProxyForUrl } from "proxy-from-env";
import { SocksProxyAgent } from "socks-proxy-agent";
import WebSocket from "ws";

const agents = new Map<string, Agent>();

/**
 * The agent a connection to `url` should go through, or `undefined` to
 * connect directly. `ws://` and `wss://` URLs follow the `HTTP_PROXY` and
 * `HTTPS_PROXY` rules.
 */
export function proxyAgentFor(url: string): Agent | undefined {
  const proxy = getProxyForUrl(url.replace(/^ws(s?):/i, "http$1:"));
  if (!proxy) return undefined;
  let agent = agents.get(proxy);
  if (!agent) {
    agent = /^socks/i.test(proxy) ? new SocksProxyAgent(proxy) : new HttpsProxyAgent(proxy);
    agents.set(proxy, agent);
  }
  return agent;
}

/** Opens a `ws` WebSocket that goes through the environment's proxy, if any. */
export function openWebSocket(url: string, options: WebSocket.ClientOptions = {}): WebSocket {
  const agent = proxyAgentFor(url);
  return new WebSocket(url, agent ? { ...options, agent } : options);
}

type HttpWithEnvProxy = typeof http & {
  setGlobalProxyFromEnv?: (env: Record<string, string | undefined>) => unknown;
};

function envVar(env: NodeJS.ProcessEnv, name: string): string | undefined {
  return env[name.toLowerCase()] || env[name] || undefined;
}

/**
 * Sends this process's `fetch` calls through the environment's proxy. Call it
 * once at startup. It needs Node 26, or else `NODE_USE_ENV_PROXY=1`.
 *
 * Node reads only `HTTP_PROXY` and `HTTPS_PROXY`, so `ALL_PROXY` fills in for
 * whichever is unset, as it does for WebSockets.
 *
 * Returns the proxy in use (password hidden), or `null` when none is set.
 */
export function useProxyFromEnv(env: NodeJS.ProcessEnv = process.env): string | null {
  const all = envVar(env, "ALL_PROXY");
  const httpsProxy = envVar(env, "HTTPS_PROXY") ?? all;
  const httpProxy = envVar(env, "HTTP_PROXY") ?? all;
  if (!httpsProxy && !httpProxy) return null;
  const setGlobalProxyFromEnv = (http as HttpWithEnvProxy).setGlobalProxyFromEnv;
  if (setGlobalProxyFromEnv) {
    try {
      setGlobalProxyFromEnv({
        HTTPS_PROXY: forNodeFetch(httpsProxy),
        HTTP_PROXY: forNodeFetch(httpProxy),
        NO_PROXY: envVar(env, "NO_PROXY"),
      });
    } catch (error) {
      console.warn(
        `fetch can't use this proxy, so it connects directly. WebSockets still use it. (${String(error)})`,
      );
    }
  } else if (env.NODE_USE_ENV_PROXY !== "1") {
    console.warn(
      "A proxy is set, but this Node version only proxies fetch with NODE_USE_ENV_PROXY=1. WebSockets still use it.",
    );
  }
  return redact((httpsProxy ?? httpProxy)!);
}

/**
 * Node's fetch proxy rejects `socks5h://`. Its `socks5://` already lets the
 * proxy resolve host names, which is what `socks5h` asks for.
 */
function forNodeFetch(proxy: string | undefined): string | undefined {
  return proxy?.replace(/^socks5h:/i, "socks5:");
}

/** Hides a proxy URL's password, for logging. */
function redact(proxy: string): string {
  try {
    const url = new URL(proxy);
    if (url.password) url.password = "***";
    return url.toString();
  } catch {
    return "(unparseable proxy URL)";
  }
}
