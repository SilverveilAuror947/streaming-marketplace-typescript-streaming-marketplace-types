import { createServer } from "node:http";
import { buyerRequest, streamAssetUpdate } from "./marketplace_stream.js";

const server = createServer(async (request, response) => {
  if (request.method !== "POST" || request.url !== "/marketplace/stream") {
    response.writeHead(404).end();
    return;
  }
  let raw = "";
  for await (const part of request) raw += part;
  const parsed = buyerRequest.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    response.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ error: parsed.error.flatten() }));
    return;
  }
  response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  try {
    for await (const event of streamAssetUpdate(parsed.data)) response.write(`data: ${JSON.stringify(event)}\n\n`);
    response.end();
  } catch (error) {
    response.write(`event: error\ndata: ${JSON.stringify({ message: error instanceof Error ? error.message : "stream failed" })}\n\n`);
    response.end();
  }
});

server.listen(3000, () => console.log("marketplace stream listening on http://localhost:3000"));
