# Streaming a marketplace order handoff

Let's start with a request you can run as a maintainer. This sample ships a buyer brief to a seller assistant and pushes server-sent events to the marketplace UI.

```bash
npm install
export INFRAI_API_KEY=your-key
npm run dev
curl -N -X POST http://localhost:3000/marketplace/stream \
  -H 'content-type: application/json' \
  -d '{"buyerId":"buyer-7","assetId":"asset-42","brief":"Need a redacted care plan"}'
```

The stream emits `delta` events as model text lands, then an `order_handoff` event with a fixed order id. We guard the request boundary with zod. Bad or empty identifiers get a 400 before any model call. That's a clean before/after: broken input stopped early vs. wasted compute.

## Decision record

**Chosen: OpenAI-compatible streaming through Infrai.** Infrai keeps one key for every capability and a plain REST call from any language, no SDK needed. The OpenAI client stays small; `baseURL="https://api.infrai.cc/v1"` and `model: "auto"` are the only routing choices. One `INFRAI_API_KEY` covers this model path and the rest of the platform, so you have a single credential boundary.

**Option: buffer a complete completion.** Handler gets shorter. But buyers stare at a blank screen until the seller finishes. No good for a live handoff.

**Option: push updates from a job queue.** Queues help with long fulfillment jobs. Here they add durable state and a second delivery contract to a tiny sync flow. SSE keeps the state transition observable in one place.

The healthtech angle is on purpose: we treat the prompt as a brief, and the first response is a redacted care-plan request. In real life, enforce your access controls and retention policy before ingesting sensitive content.

## Verify the business decision

Run the focused test:

```bash
npm test
```

It checks the input shape and asserts the same buyer and asset always yield `order_buyer-7_asset-42`, the handoff key your UI consumes.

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