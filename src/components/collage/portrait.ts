import { CanvasTexture, SRGBColorSpace } from "three";
import type { Expression } from "./expressions";

// Each crop is registered to the same 800 x 600 portrait as the opening.
// Feather the edges so the hair and cheeks stay still between drawings.
function eyeCel(name: Exclude<Expression, "open">) {
  const bothEyes = name === "half" || name === "closed";
  const canvas = document.createElement("canvas");
  canvas.width = bothEyes ? 500 : 300;
  canvas.height = bothEyes ? 280 : 250;
  const x = bothEyes ? 150 : 400;
  const ctx = canvas.getContext("2d")!;
  const cel = { canvas, x, ready: false };
  const image = new Image();
  image.onload = () => {
    function mask(cx: number, cy: number, rx: number, ry: number) {
      ctx.save();
      ctx.translate(cx - x, cy - 150);
      ctx.scale(rx, ry);
      const fade = ctx.createRadialGradient(0, 0, 0.8, 0, 0, 1);
      fade.addColorStop(0, "#000");
      fade.addColorStop(1, "transparent");
      ctx.fillStyle = fade;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    if (bothEyes) mask(283, 320, 124, 104);
    mask(535, 267, 132, 115);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(image, 0, 0);
    cel.ready = true;
  };
  image.src = `/assets/collage/kana-${name}.webp`;
  return cel;
}

export function createPortrait(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  let cels:
    | Record<Exclude<Expression, "open">, ReturnType<typeof eyeCel>>
    | undefined;
  function loadEyes() {
    cels ??= {
      blink: eyeCel("blink"),
      wink: eyeCel("wink"),
      half: eyeCel("half"),
      closed: eyeCel("closed"),
    };
  }
  const spark = new Path2D(
    "M680 94 L688 126 L714 138 L688 148 L680 182 L672 148 L646 138 L672 126 Z",
  );
  let current: Expression | undefined;

  function paint(frame: Expression) {
    const cel = frame === "open" ? undefined : cels?.[frame];
    if (!cel?.ready) frame = "open";
    if (current === frame) return;
    current = frame;
    ctx.drawImage(image, 0, 0, 800, 600);
    if (cel?.ready) {
      ctx.drawImage(cel.canvas, cel.x, 150);
      if (frame === "wink") {
        ctx.fillStyle = "#fff";
        ctx.fill(spark);
      }
    }
    // Apply the CRT treatment over the entire frame, including the new ink.
    ctx.fillStyle = "rgba(15,11,10,.19)";
    for (let i = 0; i < 600; i += 5) ctx.fillRect(0, i, 800, 1.5);
    const v = ctx.createRadialGradient(400, 300, 180, 400, 300, 478);
    v.addColorStop(0, "transparent");
    v.addColorStop(1, "#120f0c8a");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 800, 600);
    const reflection = ctx.createLinearGradient(0, 0, 250, 525);
    reflection.addColorStop(0, "#ffffff48");
    reflection.addColorStop(0.55, "#ffffff00");
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, 800, 600);
    map.needsUpdate = true;
  }

  paint("open");
  return { map, loadEyes, paint };
}
