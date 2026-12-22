// Faux salon Discord pour les tests (jalon 5) : reçoit les messages du webhook des signalements
// et les rend lisibles par GET /messages. Écoute seulement sur 127.0.0.1.
import { createServer } from "node:http";

const recus = [];
let fil = 100000;

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/messages") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(recus));
    return;
  }
  if (req.method === "GET") {
    res.writeHead(200);
    res.end("ok");
    return;
  }
  let corps = "";
  req.on("data", (morceau) => (corps += morceau));
  req.on("end", () => {
    const lu = JSON.parse(corps || "{}");
    const threadId = url.searchParams.get("thread_id");
    const canal = threadId ?? String((fil += 1));
    recus.push({ chemin: url.pathname, threadId, canal, ...lu });
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ id: String(Date.now()), channel_id: canal }));
  });
}).listen(3199, "127.0.0.1");
