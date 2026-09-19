import OpenAI from "openai";
import { z } from "zod";

export const buyerRequest = z.object({
  buyerId: z.string().min(1),
  assetId: z.string().min(1),
  brief: z.string().min(1).max(2000)
});

export type BuyerRequest = z.infer<typeof buyerRequest>;
export type MarketplaceEvent =
  | { type: "delta"; text: string }
  | { type: "order_handoff"; orderId: string; assetId: string };

export function orderIdFor(input: BuyerRequest): string {
  return `order_${input.buyerId}_${input.assetId}`;
}

export async function* streamAssetUpdate(input: BuyerRequest): AsyncGenerator<MarketplaceEvent> {
  const client = new OpenAI({
    apiKey: process.env.INFRAI_API_KEY,
    baseURL: "https://api.infrai.cc/v1"
  });
  const completion = await client.chat.completions.create({
    model: "auto",
    stream: true,
    messages: [
      { role: "system", content: "You are a marketplace seller assistant. Keep updates concise and factual." },
      { role: "user", content: `Asset ${input.assetId}. Buyer brief: ${input.brief}` }
    ]
  });

  for await (const chunk of completion) {
    const text = chunk.choices[0]?.delta?.content;
    if (text) yield { type: "delta", text };
  }
  yield { type: "order_handoff", orderId: orderIdFor(input), assetId: input.assetId };
}
