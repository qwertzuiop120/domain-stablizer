const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const TARGET = process.env.TARGET || "https://realdomain.com"; // your real domain
const PORT = process.env.PORT || 3000;                         // Railway sets this

const app = express();

// Don't put body parsers (express.json etc.) before the proxy, or POST bodies will break.
app.use(
  "/",
  createProxyMiddleware({
    target: TARGET,
    changeOrigin: true,      // sends Host: realdomain.com to the target
    ws: true,                // WebSocket support
    xfwd: true,              // adds X-Forwarded-* headers
    autoRewrite: true,       // rewrites redirect Location headers to the proxy domain
    cookieDomainRewrite: "", // cookies work on the Railway domain
    secure: true,
    on: {
      error: (err, req, res) => {
        console.error("Proxy error:", err.message);
        if (res.writeHead) {
          res.writeHead(502, { "Content-Type": "text/plain" });
          res.end("Bad gateway");
        }
      },
    },
  })
);

app.listen(PORT, "0.0.0.0", () => console.log(`Proxying -> ${TARGET} on port ${PORT}`));
