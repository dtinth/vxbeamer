// Copies every transcript you swipe right in vxbeamer to this computer's clipboard.
//
// Needs Node.js 20 or newer, and nothing else.
//
//   VXBEAMER_URL=https://vxbeamer.example.com \
//   VXBEAMER_API_KEY=your-api-key \
//   node beam-to-clipboard.mjs

import { spawn } from "node:child_process";

const server = process.env.VXBEAMER_URL?.replace(/\/+$/, "");
const apiKey = process.env.VXBEAMER_API_KEY;
if (!server || !apiKey) {
  console.error("Set VXBEAMER_URL and VXBEAMER_API_KEY first.");
  process.exit(1);
}

// The server writes a keepalive every 15 seconds. If nothing arrives for
// longer than this, the connection is dead, so start a new one.
const STALE_AFTER_MS = 45_000;

/** The command that puts its standard input on the clipboard. */
function clipboardCommand() {
  switch (process.platform) {
    case "darwin":
      return ["pbcopy"];
    case "win32":
      // `clip` mangles non-ASCII text, such as Thai, so use PowerShell.
      return ["powershell", "-NoProfile", "-Command", "$input | Set-Clipboard"];
    default:
      return process.env.WAYLAND_DISPLAY ? ["wl-copy"] : ["xclip", "-selection", "clipboard"];
  }
}

function copy(text) {
  const [command, ...args] = clipboardCommand();
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["pipe", "ignore", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with ${code}`));
    });
    child.stdin.end(text);
  });
}

async function getAccessToken() {
  const response = await fetch(`${server}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: apiKey }),
  });
  if (response.status === 401) {
    console.error("The server doesn't know this API key.");
    process.exit(1);
  }
  if (!response.ok) throw new Error(`POST /auth/token answered ${response.status}`);
  return (await response.json()).access_token;
}

async function onEvent(event) {
  if (event.type !== "swiped") return;
  const text = event.message.final ?? event.message.partial ?? "";
  if (!text) return;
  await copy(text);
  console.log(`Copied: ${text}`);
}

async function listen() {
  const token = await getAccessToken();
  const abort = new AbortController();
  let timer;
  const keepAlive = () => {
    clearTimeout(timer);
    timer = setTimeout(() => abort.abort(), STALE_AFTER_MS);
  };
  keepAlive();

  try {
    // The token is only checked when the stream opens, so it doesn't matter
    // that it expires while the stream stays open.
    const response = await fetch(`${server}/sse?events=swiped`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: abort.signal,
    });
    if (!response.ok) throw new Error(`GET /sse answered ${response.status}`);
    console.log(`Connected to ${server}. Swipe a transcript right to copy it here.`);

    const decoder = new TextDecoder();
    let buffer = "";
    for await (const chunk of response.body) {
      keepAlive();
      buffer += decoder.decode(chunk, { stream: true });
      let newline;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newline).replace(/\r$/, "");
        buffer = buffer.slice(newline + 1);
        if (!line.startsWith("data:")) continue;
        try {
          await onEvent(JSON.parse(line.slice(5)));
        } catch (error) {
          console.error(`Couldn't copy: ${error.message}`);
        }
      }
    }
  } finally {
    clearTimeout(timer);
  }
}

while (true) {
  try {
    await listen();
    console.error("The connection closed.");
  } catch (error) {
    console.error(error.name === "AbortError" ? "The connection went quiet." : error.message);
  }
  // Swipes made while disconnected are not sent again.
  console.error("Reconnecting in 5 seconds…");
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
