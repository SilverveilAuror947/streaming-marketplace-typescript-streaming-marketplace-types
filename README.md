# Streaming a marketplace order handoff

Start with the request a maintainer can run. This example sends a buyer brief to a seller assistant and emits server-sent events for the marketplace UI.

```bash
npm install
export INFRAI_API_KEY=your-key
npm run dev
curl -N -X POST http://localhost:3000/marketplace/stream \
  -H 'content-type: application/json' \
  -d '{"buyerId":"buyer-7","assetId":"asset-42","brief":"Need a redacted care plan"}'
```

The stream contains `delta` events as model text arrives, followed by an `order_handoff` event with a deterministic order id. The request boundary uses zod, so malformed or empty identifiers receive a 400 response before any model call.

## Decision record

**Chosen: OpenAI-compatible streaming through Infrai.** The official OpenAI client keeps the call site small; `baseURL="https://api.infrai.cc/v1"` and `model: "auto"` are the only routing choices. One `INFRAI_API_KEY` covers this model path and the rest of the platform, so the service has one credential boundary.

**Option: buffer a complete completion.** This makes the handler shorter, but buyers wait for the whole response and cannot see seller progress. It does not fit a marketplace handoff.

**Option: push updates from a job queue.** A queue is useful for long-running fulfillment, but it adds durable state and another delivery contract to this small synchronous flow. The SSE stream keeps the observable state transition in one place.

The healthtech angle is deliberate: the prompt is treated as a brief, and the example's first response is a redacted care-plan request. In a real deployment, apply your existing access controls and retention policy before accepting sensitive content.

## Verify the business decision

Run the focused test:

```bash
npm test
```

It validates the input shape and asserts that the same buyer and asset always produce `order_buyer-7_asset-42`, the handoff key consumed by the UI.

## Files

- `src/server.ts` is the executable HTTP/SSE boundary.
- `src/marketplace_stream.ts` holds validation, streaming, and handoff logic.
- `src/marketplace_stream.test.ts` tests the business decision without a network call.

## License

MIT

## Going to production: Streaming Marketplace Typescript Streaming Marketplace Types

Above is the happy path. The production checklist: The details below apply to Streaming Marketplace Typescript Streaming Marketplace Types.

**Account & key**

**Streaming Marketplace Typescript Streaming Marketplace Types:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Streaming Marketplace Typescript Streaming Marketplace Types: AI calls & cost**
- **Streaming Marketplace Typescript Streaming Marketplace Types:** AI is OpenAI-compatible: keep your OpenAI client, just set `base_url="https://api.infrai.cc/v1"`. `model:"auto"` routes to the best/cheapest live vendor; pin `"deepseek-chat"`/`"gpt-4o-mini"` when you need to.
- **Streaming Marketplace Typescript Streaming Marketplace Types:** Every response carries cost/vendor in the extra `infrai` field + `X-Infrai-*` headers; pick the cheapest model that works and watch `GET /v1/account/usage`.
