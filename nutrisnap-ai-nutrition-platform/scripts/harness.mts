import { readFileSync } from "node:fs";
import * as clf from "../src/lib/classifier";

const analyze = (clf as any).analyzeImageBuffer ?? (clf as any).default?.analyzeImageBuffer;

for (const file of process.argv.slice(2)) {
  try {
    const buf = readFileSync(file);
    const r = await analyze(buf);
    const f = r.features;
    console.log(
      `${(file.split("/").pop() ?? "").padEnd(14)} -> ${r.prediction.name.padEnd(18)} ${(r.prediction.confidence * 100).toFixed(0)}% d=${r.prediction.distance.toFixed(3)} | alts ${r.alternatives.map((a: any) => `${a.name}(${(a.confidence*100).toFixed(0)}%)`).join(" ")} | dom ${f.dominant.map((d: any) => d.hex).join(" ")} sat=${f.saturation.toFixed(2)} bri=${f.brightness.toFixed(2)} tex=${f.texture.toFixed(2)} div=${f.diversity.toFixed(2)}`,
    );
  } catch (error) {
    console.log(`${file} -> ERROR ${(error as Error).message}`);
  }
}
