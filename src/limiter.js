import Bottleneck from "bottleneck";

// Max 5 Gemini requests per minute
export const geminiLimiter = new Bottleneck({
  reservoir: 5,                      // 5 tokens
  reservoirRefreshAmount: 5,          // refill to 5
  reservoirRefreshInterval: 60 * 1000 // every 60 sec
});
