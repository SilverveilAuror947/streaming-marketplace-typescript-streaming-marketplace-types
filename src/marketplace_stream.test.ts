import test from "node:test";
import assert from "node:assert/strict";
import { buyerRequest, orderIdFor } from "./marketplace_stream.js";

test("a validated buyer request gets a stable order handoff id", () => {
  const input = buyerRequest.parse({ buyerId: "buyer-7", assetId: "asset-42", brief: "Need a redacted care plan" });
  assert.equal(orderIdFor(input), "order_buyer-7_asset-42");
  assert.throws(() => buyerRequest.parse({ buyerId: "", assetId: "asset-42", brief: "x" }));
});
