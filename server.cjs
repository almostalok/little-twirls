const fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http");
const root = path.resolve(__dirname, "out");
http
  .createServer((req, res) => {
    const uri = req.url.split("?")[0];
    const file = path.resolve(root, "." + (uri === "/" ? "/index.html" : uri));
    if (
      !file.startsWith(root + path.sep) ||
      !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".html": "text/html; charset=utf-8",
        ".webp": "image/webp",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".txt": "text/plain",
      }[path.extname(file)] || "application/octet-stream",
    );
    fs.createReadStream(file).pipe(res);
  })
  .listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173"));
