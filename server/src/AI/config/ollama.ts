import { ChatOllama } from "@langchain/ollama";

export const getOllamaBaseUrl = (): string =>
  process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";

export const getOllamaModelName = (): string =>
  process.env.OLLAMA_MODEL ?? "qwen3:4b";

export const createOllamaModel = (): ChatOllama =>
  new ChatOllama({
    model: getOllamaModelName(),
    baseUrl: getOllamaBaseUrl(),
    temperature: 0.3,
    think: false,
    numCtx: 16384,
    numPredict: 2048,
  });
