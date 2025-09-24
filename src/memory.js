// // memory.js
// import { MemoryVectorStore } from "langchain/vectorstores/memory";
// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import { BufferMemory } from "langchain/memory";

// // ---------- Short-term memory ----------
// export const shortMemory = new BufferMemory({
//   memoryKey: "chat_history",
//   returnMessages: true,
// });

// // ---------- Long-term memory store ----------
// const store = new MemoryVectorStore(
//   new GoogleGenerativeAIEmbeddings({
//     apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI", // put key in .env
//     model: "embedding-001", // or another Gemini embedding model
//   })
// );

// // ---------- Add long-term memory ----------
// export async function addLongMemory(text) {
//   // Force whatever comes in to be a string
//   const safeText = typeof text === "string" ? text : JSON.stringify(text);
//   await store.addDocuments([{ pageContent: safeText }]);
// }

// // ---------- Recall long-term memory ----------
// export async function recallLongMemory(query) {
//   // Ensure query is a plain string
//   const q = typeof query === "string" ? query : JSON.stringify(query);
//   const results = await store.similaritySearch(q, 2);
//   return results.map(r => r.pageContent).join("\n");
// }

// // Export the store in case you need direct access elsewhere
// export { store };


import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { BufferMemory } from "langchain/memory";
import { geminiLimiter } from "./limiter.js";

// ---- Short-term memory ----
export const shortMemory = new BufferMemory({
  memoryKey: "chat_history",
  returnMessages: true,
});

// ---- Long-term memory store (in-memory vector DB) ----
const store = new MemoryVectorStore(
  new GoogleGenerativeAIEmbeddings({
    apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI",
    model: "embedding-001",
  })
);

// ---- Add to long-term memory (rate-limited) ----
export async function addLongMemory(text) {
  const safeText = typeof text === "string" ? text : JSON.stringify(text);
  await geminiLimiter.schedule(() =>
    store.addDocuments([{ pageContent: safeText }])
  );
}

// ---- Recall long-term memory (rate-limited) ----
export async function recallLongMemory(query) {
  const q = typeof query === "string" ? query : JSON.stringify(query);
  const results = await geminiLimiter.schedule(() =>
    store.similaritySearch(q, 2)
  );
  return results.map(r => r.pageContent).join("\n");
}

export { store };
