import http from "node:http";
import net from "node:net";
import type { AddressInfo } from "node:net";
import { HttpsProxyAgent } from "https-proxy-agent";
import { SocksProxyAgent } from "socks-proxy-agent";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { WebSocketServer } from "ws";
import { openWebSocket, proxyAgentFor, useProxyFromEnv } from "./proxy.ts";

const PROXY_VARS = ["HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY", "NO_PROXY"].flatMap((name) => [
  name,
  name.toLowerCase(),
]);

beforeEach(() => {
  for (const name of PROXY_VARS) vi.stubEnv(name, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("connects directly when no proxy is set", () => {
  expect(proxyAgentFor("wss://example.com/ws")).toBeUndefined();
});

test("wss:// follows HTTPS_PROXY, including SOCKS proxies", () => {
  vi.stubEnv("HTTPS_PROXY", "socks5h://127.0.0.1:1080");
  expect(proxyAgentFor("wss://example.com/ws")).toBeInstanceOf(SocksProxyAgent);
  expect(proxyAgentFor("ws://example.com/ws")).toBeUndefined();
});

test("ws:// follows HTTP_PROXY", () => {
  vi.stubEnv("HTTP_PROXY", "http://127.0.0.1:3128");
  expect(proxyAgentFor("ws://example.com/ws")).toBeInstanceOf(HttpsProxyAgent);
});

test("ALL_PROXY covers both, and NO_PROXY opts hosts out", () => {
  vi.stubEnv("ALL_PROXY", "socks5://127.0.0.1:1080");
  vi.stubEnv("NO_PROXY", "internal.example");
  expect(proxyAgentFor("wss://example.com/ws")).toBeInstanceOf(SocksProxyAgent);
  expect(proxyAgentFor("https://api.groq.com")).toBeInstanceOf(SocksProxyAgent);
  expect(proxyAgentFor("wss://internal.example/ws")).toBeUndefined();
});

test("reuses one agent per proxy", () => {
  vi.stubEnv("HTTPS_PROXY", "socks5://127.0.0.1:1080");
  expect(proxyAgentFor("wss://a.example")).toBe(proxyAgentFor("wss://b.example"));
});

test("useProxyFromEnv does nothing without a proxy", () => {
  const spy = vi.spyOn(http, "setGlobalProxyFromEnv").mockImplementation(() => () => {});
  expect(useProxyFromEnv({})).toBeNull();
  expect(spy).not.toHaveBeenCalled();
});

test("useProxyFromEnv hands Node the proxy, with ALL_PROXY filling in", () => {
  const spy = vi.spyOn(http, "setGlobalProxyFromEnv").mockImplementation(() => () => {});
  const shown = useProxyFromEnv({
    ALL_PROXY: "socks5://user:secret@proxy.example:1080",
    no_proxy: "localhost",
  });
  expect(spy).toHaveBeenCalledWith({
    HTTPS_PROXY: "socks5://user:secret@proxy.example:1080",
    HTTP_PROXY: "socks5://user:secret@proxy.example:1080",
    NO_PROXY: "localhost",
  });
  expect(shown).not.toContain("secret");
});

test("useProxyFromEnv gives Node socks5:// for socks5h://, which it rejects", () => {
  const spy = vi.spyOn(http, "setGlobalProxyFromEnv").mockImplementation(() => () => {});
  useProxyFromEnv({ HTTPS_PROXY: "socks5h://proxy.example:1080" });
  expect(spy).toHaveBeenCalledWith(
    expect.objectContaining({ HTTPS_PROXY: "socks5://proxy.example:1080" }),
  );
});

test("useProxyFromEnv warns instead of crashing on a proxy Node rejects", () => {
  vi.spyOn(http, "setGlobalProxyFromEnv").mockImplementation(() => {
    throw new Error("Invalid URL protocol");
  });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  expect(useProxyFromEnv({ HTTPS_PROXY: "socks4://proxy.example:1080" })).toBe(
    "socks4://proxy.example:1080",
  );
  expect(warn).toHaveBeenCalledOnce();
});

/** A no-auth SOCKS5 server that records where each CONNECT goes. */
async function startSocksServer() {
  const destinations: string[] = [];
  const server = net.createServer((client) => {
    client.once("data", () => {
      client.write(Buffer.from([5, 0]));
      client.once("data", (req: Buffer) => {
        let host: string;
        let offset: number;
        if (req[3] === 1) {
          host = [...req.subarray(4, 8)].join(".");
          offset = 8;
        } else {
          const len = req[4]!;
          host = req.subarray(5, 5 + len).toString();
          offset = 5 + len;
        }
        const port = req.readUInt16BE(offset);
        destinations.push(`${host}:${port}`);
        const upstream = net.connect(port, host, () => {
          client.write(Buffer.from([5, 0, 0, 1, 0, 0, 0, 0, 0, 0]));
          upstream.pipe(client);
          client.pipe(upstream);
        });
        upstream.on("error", () => client.destroy());
        client.on("error", () => upstream.destroy());
      });
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, destinations, port: (server.address() as AddressInfo).port };
}

test("openWebSocket goes through a SOCKS5 proxy end to end", async () => {
  const socks = await startSocksServer();
  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  await new Promise<void>((resolve) => wss.once("listening", resolve));
  wss.on("connection", (socket) => socket.on("message", (data) => socket.send(data)));
  const target = `127.0.0.1:${(wss.address() as AddressInfo).port}`;

  try {
    vi.stubEnv("HTTP_PROXY", `socks5://127.0.0.1:${socks.port}`);
    const ws = openWebSocket(`ws://${target}`);
    const echoed = await new Promise<string>((resolve, reject) => {
      ws.once("open", () => ws.send("hello"));
      ws.once("message", (data: Buffer) => resolve(data.toString()));
      ws.once("error", reject);
    });
    ws.close();

    expect(echoed).toBe("hello");
    expect(socks.destinations).toEqual([target]);
  } finally {
    wss.close();
    socks.server.close();
  }
});
