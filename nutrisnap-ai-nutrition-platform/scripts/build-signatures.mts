import { writeFileSync } from "node:fs";
import * as clf from "../src/lib/classifier";

const extract = (clf as any).extractFeatures ?? (clf as any).default?.extractFeatures;

/** food key -> curated Pexels photo ids showing (mostly) that food */
const REF: Record<string, number[]> = {
  banana: [2872755],
  watermelon: [9018423],
  salad: [9893216, 27400762, 1640777, 6978146],
  burger: [5836843, 18007677, 10701942, 32402083],
  pizza: [29957585, 31450848, 34574549],
  coffee: [27496550, 17730447, 35518637],
  cake: [9419865, 13063258, 41058495],
  "ice-cream": [5060452, 6412941, 39707084],
  biryani: [28909537, 31537385],
  smoothie: [13222801],
  oatmeal: [28286256],
  cookies: [6431598],
  curry: [35008222, 36478888],
};

async function fetchImg(id: number) {
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=700`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

const out: Record<string, unknown> = {};
for (const [key, ids] of Object.entries(REF)) {
  const feats: any[] = [];
  for (const id of ids) {
    try {
      feats.push(await extract(await fetchImg(id)));
    } catch (e) {
      console.error(`  ! ${key}/${id}: ${(e as Error).message}`);
    }
  }
  if (!feats.length) continue;
  const colors = [0, 1, 2].map((i) => {
    const c = [0, 0, 0];
    let n = 0;
    for (const f of feats) {
      const d = f.dominant[i];
      if (!d) continue;
      c[0] += d.color[0]; c[1] += d.color[1]; c[2] += d.color[2]; n++;
    }
    return c.map((v) => Math.round(v / (n || 1)));
  });
  const avg = (fn: (f: any) => number) =>
    feats.reduce((s, f) => s + fn(f), 0) / feats.length;
  out[key] = {
    colors,
    saturation: +avg((f) => f.saturation).toFixed(3),
    brightness: +avg((f) => f.brightness).toFixed(3),
    texture: +avg((f) => f.texture).toFixed(3),
    diversity: +avg((f) => f.diversity).toFixed(3),
    samples: feats.length,
  };
  console.log(key.padEnd(12), JSON.stringify(out[key]));
}
writeFileSync("src/lib/measured-signatures.json", JSON.stringify(out, null, 2) + "\n");
console.log("wrote src/lib/measured-signatures.json");
