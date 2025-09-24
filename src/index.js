// import "dotenv/config";
// import readline from "readline";
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
// import { ConversationChain } from "langchain/chains";
// import { shortMemory, addLongMemory, recallLongMemory } from "./memory.js";
// import { createVectorStore } from "./vectorStore.js";
// import { buildChain } from "./chains.js";

// async function main() {
//   const store = await createVectorStore();
//   const chain = new ConversationChain({
//     llm: new ChatGoogleGenerativeAI({
//       apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI", // put key in .env
//       model: "gemini-1.5-flash",
//     }),
//     memory: shortMemory,
//   });

//   const advancedChain = buildChain();

//   const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
//   console.log("✈️  Travel Helper Bot (type 'exit' to quit)");
 

//   const loop = () => rl.question("> ", async (msg) => {
    
//  if (msg.toLowerCase() === "exit") return rl.close();
//     try {
//           // long-term recall
//     const past = await recallLongMemory(store, msg);

//     // multi-step chain for better context building
//     const { text } = await advancedChain.call({
//       input: msg,
//       context: past,
//     });

//     // Chat with short-term memory + long-term context
//     const response = await chain.call({ input: text });
//     console.log("\nAssistant:", response.response, "\n");

//     // store conversation in long-term memory
//     await addLongMemory(store, `User: ${msg}\nAssistant: ${response.response}`);
      
//     } catch (error) {
//       if (error.status === 429) {
//         console.error("❗ Quota exceeded for Gemini API. Please check your plan and billing details.");
//       } else {
//         console.error("❗ An error occurred:", error.message);
//       }
      
//     }



//     loop();
//   });

//   loop();
// }

// main();


import "dotenv/config";
import readline from "readline";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ConversationChain } from "langchain/chains";
import { shortMemory, addLongMemory, recallLongMemory } from "./memory.js";
import { createVectorStore } from "./vectorStore.js";
import { buildChain } from "./chains.js";
import { geminiLimiter } from "./limiter.js";

async function main() {
  const store = await createVectorStore();

  // Short-term conversational memory
  const chatModel = new ChatGoogleGenerativeAI({
    apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI",
    model: "gemini-1.5-flash",
  });

  // Rate-limit ConversationChain calls
  const chain = new ConversationChain({
    llm: {
      call: (args) => geminiLimiter.schedule(() => chatModel.call(args)),
    },
    memory: shortMemory,
  });

  const advancedChain = buildChain();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("✈️  Travel Helper Bot (type 'exit' to quit)");

  const loop = () =>
    rl.question("> ", async (msg) => {
      if (msg.toLowerCase() === "exit") return rl.close();

      try {
        const past = await recallLongMemory(msg);

        // Single advanced step (summary + answer)
        const { text } = await advancedChain.call({
          input: msg,
          context: past,
        });

        // Short-term memory conversation
        const response = await chain.call({ input: text });

        console.log("\nAssistant:", response.response, "\n");

        // Store conversation snippet in long-term memory
        await addLongMemory(`User: ${msg}\nAssistant: ${response.response}`);
      } catch (error) {
        if (error.status === 429) {
          console.error("❗ Quota exceeded. Waiting for limiter...");
        } else {
          console.error("❗ Error:", error.message || error);
        }
      }

      loop();
    });

  loop();
}

main();
