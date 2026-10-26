import * as THREE from "three";

const SIZE = 1024;

function canvas() {
  const el = document.createElement("canvas");
  el.width = SIZE;
  el.height = SIZE;
  return { el, ctx: el.getContext("2d")! };
}

function finish(el: HTMLCanvasElement, repeat = 1) {
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  return texture;
}

/** Monolith faces: a dark machined surface with faintly etched circuitry. */
export function etchTexture(dark: boolean) {
  const { el, ctx } = canvas();
  const base = dark ? "#10151f" : "#b7bec9";
  const line = dark ? "#1d2534" : "#aab2bd";
  const pad = dark ? "#27324a" : "#9aa3b0";

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // fine brushed grain
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * SIZE;
    ctx.fillStyle = dark ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.025)";
    ctx.fillRect(0, y, SIZE, 1);
  }

  // orthogonal etched routing with pads at the bends
  ctx.strokeStyle = line;
  ctx.lineWidth = 3;
  ctx.lineCap = "square";
  for (let i = 0; i < 46; i++) {
    let x = Math.random() * SIZE;
    let y = Math.random() * SIZE;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let leg = 0; leg < 4; leg++) {
      const length = 60 + Math.random() * 220;
      if (leg % 2 === 0) x += Math.random() > 0.5 ? length : -length;
      else y += Math.random() > 0.5 ? length : -length;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = pad;
    ctx.fillRect(x - 6, y - 6, 12, 12);
  }

  // a few rectangular cut-outs, like machined panels
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const w = 80 + Math.random() * 180;
    const h = 40 + Math.random() * 120;
    ctx.strokeRect(Math.random() * (SIZE - w), Math.random() * (SIZE - h), w, h);
  }

  return finish(el);
}
