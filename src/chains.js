// import {PromptTemplate} from "@langchain/core/prompts";
// import {LLMChain, SequentialChain} from "langchain/chains";
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// const model = new ChatGoogleGenerativeAI({
//     apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI",
//     model: "gemini-1.5-flash", // It's good practice to use 'latest'
//     temperature: 0,
// })

// export function buildChain() {

//     const summarizePrompt = new PromptTemplate({
//         template: "Summarize this user message in one line:\n{input}",
//         inputVariables: ["input"],
//     })
//     const answerPrompt = new PromptTemplate({
//         template:"Using the summary: {summary}\nAnd this context:\n{context}\nAnswer the user clearly.",
//         inputVariables: ["summary", "context"],
//     })

//     const summarizeChain = new LLMChain({llm:model,prompt:summarizePrompt,outputKey:"summary"});
// const answerChain = new LLMChain({llm:model,prompt:answerPrompt});

// const res = new SequentialChain({
//     chains:[summarizeChain,answerChain],
//     inputVariables:["input","context"],
//     outputVariables:["summary","text"],
// });
// return res;
// }

import { PromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { geminiLimiter } from "./limiter.js";

const model = new ChatGoogleGenerativeAI({
  apiKey: "AIzaSyA27slhT01TG7rP031LZEe1qYS20ArKBzI",
  model: "gemini-1.5-flash",
  temperature: 0,
});

// Wrap LLM call with limiter
function rateLimitedLLMCall(args) {
  return geminiLimiter.schedule(() => model.call(args));
}

export function buildChain() {
  const combinedPrompt = new PromptTemplate({
    template: `Summarize the message and answer clearly in one response.
Message: {input}
Relevant context:
{context}`,
    inputVariables: ["input", "context"],
  });

  return new LLMChain({
    llm: { call: rateLimitedLLMCall }, // custom wrapper
    prompt: combinedPrompt,
  });
}
