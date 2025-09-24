
// createVectorStore.js
// import fs from "fs";
// import { MemoryVectorStore } from "langchain/vectorstores/memory";
// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import "dotenv/config"; // so that process.env.GOOGLE_API_KEY works

// export async function createVectorStore() {
//   // 1. Read your text file
//   const text = fs.readFileSync("../data/travel-faq.txt", "utf8");

//   // 2. Convert into LangChain document objects
//   const docs = text
//     .split("\n\n")                // split paragraphs
//     .filter(Boolean)              // remove empty ones
//     .map(t => ({ pageContent: t })); // each doc must have pageContent

//   // 3. Create an in-memory vector store using free Gemini embeddings
//   const store = await MemoryVectorStore.fromDocuments(
//     docs,
//     new GoogleGenerativeAIEmbeddings({
//       apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI", // put key in .env
//       model: "embedding-001",      // free Gemini embedding model
//     })
//   );

//   return store;
// }


import fs from "fs";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { geminiLimiter } from "./limiter.js";
import "dotenv/config";

export async function createVectorStore() {
  const text = fs.readFileSync("../data/travel-faq.txt", "utf8");
  const docs = text
    .split("\n\n")
    .filter(Boolean)
    .map(t => ({ pageContent: t }));

  // Rate-limit the embedding creation
  const store = await geminiLimiter.schedule(() =>
    MemoryVectorStore.fromDocuments(
      docs,
      new GoogleGenerativeAIEmbeddings({
        apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI",
        model: "embedding-001",
      })
    )
  );

  return store;
}
