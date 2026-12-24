// 2026-12-24 (site session): NSFW classification runs in a Web Worker so
// TensorFlow.js model loading/inference never blocks the main thread (image
// decode, scroll, loading-gate timers, taps). The main thread draws a small
// 224px RGBA frame and transfers the buffer; this worker builds the tensor,
// classifies with the bundled nsfwjs MobileNetV2 model, and replies with the
// predictions. Model is loaded once per worker.
import * as tf from "@tensorflow/tfjs";
import * as nsfwjs from "nsfwjs";

type ScanRequest = {
  id: number;
  width: number;
  height: number;
  data: Uint8Array;
};

type Prediction = { className: string; probability: number };

let modelPromise: Promise<{ classify: (input: tf.Tensor3D) => Promise<Prediction[]> }> | null = null;

function getModel() {
  if (!modelPromise) {
    modelPromise = nsfwjs.load() as unknown as Promise<{
      classify: (input: tf.Tensor3D) => Promise<Prediction[]>;
    }>;
  }
  return modelPromise;
}

self.onmessage = async (event: MessageEvent<ScanRequest>) => {
  const { id, width, height, data } = event.data;
  try {
    const model = await getModel();
    // Data arrives as RGBA; keep RGB channels only (nsfwjs previously used
    // tf.browser.fromPixels which drops alpha).
    const tensor = tf
      .tensor3d(data, [height, width, 4], "int32")
      .slice([0, 0, 0], [height, width, 3]) as tf.Tensor3D;
    const predictions = await model.classify(tensor);
    tensor.dispose();
    (self as unknown as Worker).postMessage({ id, predictions });
  } catch (err) {
    (self as unknown as Worker).postMessage({
      id,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
