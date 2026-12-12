import { env, pipeline } from "@huggingface/transformers";

env.allowLocalModels = false;
let transcriber = null;
let activeModel = null;

self.onmessage = async ({ data }) => {
  if (data.type !== "transcribe") return;
  try {
    if (!data.model) throw new Error("No hay un modelo de transcripción configurado.");
    if (!transcriber || activeModel !== data.model) {
      activeModel = data.model;
      transcriber = await pipeline("automatic-speech-recognition", data.model, {
        device: data.webgpu ? "webgpu" : "wasm",
        revision: data.revision || "main",
        progress_callback: (progress) => {
          self.postMessage({ type: "progress", progress: progress.progress || 0 });
        }
      });
    }
    const result = await transcriber(data.audio, {
      language: "spanish",
      task: "transcribe",
      chunk_length_s: 30,
      stride_length_s: 5
    });
    self.postMessage({ type: "result", text: (result.text || "").trim() });
  } catch (error) {
    self.postMessage({ type: "error", message: error instanceof Error ? error.message : "No se pudo transcribir." });
  }
};
