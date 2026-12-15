---
"vxasr": minor
"backend": minor
---

Outbound connections honour `HTTPS_PROXY`, `HTTP_PROXY`, `ALL_PROXY` and `NO_PROXY`, with HTTP or SOCKS proxies (`socks5://`, `socks5h://`). Vendor WebSockets and Groq always use them. For `fetch`, the server and the `vxasr` CLI call the new `useProxyFromEnv()` at startup; library users call it themselves. It needs Node 26, or `NODE_USE_ENV_PROXY=1`.
