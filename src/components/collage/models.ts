import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const tau = 2 * Math.PI;
const cream = 0xf2e8d2;
const black = 0x1e1b18;
const scarlet = 0xed3216;

function enamel(color: number, roughness = 0.5, metalness = 0.1) {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

function part(
  parent: Group,
  geometry: BufferGeometry,
  material: Material | number,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new Mesh(
    geometry,
    typeof material === "number" ? enamel(material) : material,
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(
  parent: Group,
  color: Material | number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return part(
    parent,
    r ? new RoundedBoxGeometry(w, h, d, 3, r) : new BoxGeometry(w, h, d),
    color,
    x,
    y,
    z,
  );
}

function dial(
  parent: Group,
  color: Material | number,
  x: number,
  y: number,
  z: number,
  radius: number,
  depth: number,
) {
  const geo = new CylinderGeometry(radius, radius, depth, 64);
  geo.rotateX(Math.PI / 2);
  return part(parent, geo, color, x, y, z);
}

function cable(
  parent: Group,
  coords: number[][],
  radius: number,
  color: Material | number,
) {
  const path = new CatmullRomCurve3(
    coords.map(([x, y, z]) => new Vector3(x, y, z)),
  );
  return part(
    parent,
    new TubeGeometry(path, 80, radius, 10, false),
    color,
    0,
    0,
    0,
  );
}

function print(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return new MeshBasicMaterial({ map, transparent: true });
}

function lettering(
  parent: Group,
  text: string,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
) {
  const ink = print(512, 96, (ctx) => {
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.font = "900 84px Arial";
    ctx.fillText(text, 256, 78, 500);
  });
  return part(parent, new PlaneGeometry(w, h), ink, x, y, z);
}

function glass(image: HTMLImageElement) {
  const screen = print(800, 600, (ctx) => {
    ctx.drawImage(image, 0, 0, 800, 600);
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
  });
  // Bulge the glass outwards and pull the corners in towards the bezel.
  const face = new PlaneGeometry(260, 196, 48, 40);
  const points = face.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) / 130,
      y = points.getY(i) / 98;
    points.setXYZ(
      i,
      130 * x * (1 - 0.064 * y ** 6),
      98 * y * (1 - 0.084 * x ** 6),
      10 * (1 - x * x) * (1 - y * y),
    );
  }
  return new Mesh(face, screen);
}

export function television(image: HTMLImageElement) {
  const tv = new Group();
  const trim = enamel(0x393631, 0.32, 0.35);
  const silver = enamel(0xc4bdb1, 0.29, 0.55);
  const caseColor = enamel(cream, 0.68);
  box(tv, 0x767168, 0, 0, -40, 307, 213, 105, 16);
  box(tv, caseColor, 0, 0, -2, 366, 254, 132, 13);
  box(tv, trim, 0, 0, 58, 365, 253, 16, 8);
  box(tv, caseColor, 0, 0, 80, 366, 254, 33, 12);
  // Vents on the top and right stay visible as the cabinet turns.
  for (let i = -18; i <= 18; i++)
    box(tv, trim, i * 7 + 15, 127.2, 3, 3.5, 0.5, 65);
  for (let i = 0; i < 23; i++)
    box(tv, trim, 183.1, 86 - i * 6, -13, 0.6, 3, 66);
  box(tv, 0x8c8579, -30, 0, 96, 287, 224, 25, 12);
  box(tv, black, -30, 0, 100, 283, 220, 31, 15);
  const screen = glass(image);
  screen.position.set(-30, 0, 116);
  tv.add(screen);
  box(tv, 0xa49d8f, 142, 2, 96, 54, 220, 5, 2);
  box(tv, trim, 142, 2, 99, 51, 217, 3, 1);
  for (const y of [82, 34]) {
    dial(tv, black, 142, y, 103, 21, 6);
    dial(tv, silver, 142, y, 108, 18, 9);
    dial(tv, trim, 142, y, 114, 15, 6);
    box(tv, black, 142, y, 118, 25, 7, 4, 1).rotation.z =
      y === 82 ? 0.7 : -0.45;
    box(tv, cream, 142, y, 120, 21, 1.6, 1).rotation.z = y === 82 ? 0.7 : -0.45;
  }
  box(tv, black, 142, -6, 101, 44, 21, 3, 1);
  box(tv, scarlet, 130, -6, 105, 12, 11, 6, 1);
  box(tv, caseColor, 149, -6, 104, 19, 11, 6, 1);
  for (let i = 0; i < 13; i++)
    box(tv, 0x0f0f0f, 142, -25 - i * 5, 101, 42, 3, 2);
  lettering(tv, "S E R E I N", "#f9edd7", 142, -98, 101, 42, 7);
  for (const x of [-127, 127]) box(tv, trim, x, -131, 25, 52, 13, 54, 4);
  // Telescoping aerials, with chrome tips.
  for (const sign of [-1, 1]) {
    const x = -55 + sign * 105;
    cable(
      tv,
      [
        [-55, 131, -3],
        [x, 254 - sign * 16, -3],
      ],
      2.1,
      trim,
    );
    dial(tv, silver, x, 254 - sign * 16, -3, 4, 6);
  }
  box(tv, black, -55, 131, -3, 49, 13, 32, 5);
  return tv;
}

// One translucent face and an open edge keep the paper artwork visible
// through the grooves. An opaque cylinder underneath would cancel the tint.
export function vinyl() {
  const record = new Group();
  const rim = new CylinderGeometry(172, 172, 5, 160, 1, true);
  rim.rotateX(Math.PI / 2);
  const edge = enamel(0x5a504f, 0.18, 0.5);
  edge.transparent = true;
  edge.opacity = 0.72;
  part(record, rim, edge, 0, 0, 0);

  const grooves = print(1024, 1024, (ctx) => {
    ctx.translate(512, 512);
    function ring(radius: number, width: number, color: string) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, tau);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    // Alternating reflective bands of smoke, warm silver and blue pearl.
    const sheen = ctx.createConicGradient(-0.68, 0, 0);
    const bands = [
      [0, "#14111ad6"],
      [0.085, "#23222bc8"],
      [0.116, "#928b9c98"],
      [0.124, "#e2c5adab"],
      [0.136, "#e2edeea8"],
      [0.15, "#8b9eb192"],
      [0.174, "#37333fa8"],
      [0.22, "#131017db"],
      [0.345, "#232027ce"],
      [0.39, "#78606498"],
      [0.415, "#c798807d"],
      [0.432, "#71627091"],
      [0.48, "#211921c2"],
    ] as const;
    for (const offset of [0, 0.5]) {
      for (const [t, color] of bands) sheen.addColorStop(t + offset, color);
    }
    sheen.addColorStop(1, "#14111ad6");
    ctx.fillStyle = sheen;
    ctx.fillRect(-512, -512, 1024, 1024);
    // Tracks, including clear spaces between songs and a translucent lip.
    for (const [from, to] of [
      [198, 254],
      [262, 310],
      [319, 368],
      [377, 419],
      [428, 480],
    ]) {
      for (let r = from; r < to; r += 3.3) {
        ring(r, 1.65, "#0b090f88");
        ring(r + 1.6, 0.85, "#f6e2d94d");
      }
      ring(from, 2, "#111019b0");
      ring(to, 1.8, "#eadcd489");
    }
    ring(187, 6, "#120e15bb");
    ring(193, 1.6, "#fff3df87");
    ring(485, 3, "#18151aa8");
    ring(490, 2, "#f8efe69f");
    ring(499, 8, "#f8e2ce33");
    ring(506, 3, "#ffeedbb5");
    ring(510, 4, "#231f2499");
    ctx.setLineDash([2, 10]);
    ring(497, 5, "#fff1e4ba");
  });
  grooves.depthWrite = false;
  part(record, new CircleGeometry(172, 192), grooves, 0, 0, 2.55);

  const sticker = print(720, 720, (ctx) => {
    ctx.translate(360, 360);
    const ink = "#171418";
    const paper = "#fff1d7";
    ctx.fillStyle = "#ff4b29";
    ctx.fillRect(-360, -360, 720, 720);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 353, 0, tau);
    ctx.stroke();
    // Offset, elliptical overprint on the lower half of the label.
    for (let i = 0; i < 13; i++) {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(95, 332, 432, 95 + i * 11, -0.29, 0, tau);
      ctx.stroke();
    }
    ctx.rotate(-0.17);
    ctx.textAlign = "center";
    ctx.fillStyle = ink;
    ctx.font = "bold 38px monospace";
    ctx.fillText("S E R E I N", 0, -239);
    ctx.font = "182px Anton, sans-serif";
    ctx.fillText("K-POP", 0, -35, 515);
    ctx.fillStyle = paper;
    ctx.fillText("K-POP", -6, -43, 515);
    ctx.fillStyle = ink;
    ctx.font = "bold 34px monospace";
    ctx.fillText("SIDE A", -165, 40);
    ctx.fillText("33⅓ RPM", 165, 40);
    ctx.fillRect(-239, 76, 478, 60);
    ctx.fillStyle = paper;
    ctx.font = "bold 35px monospace";
    ctx.fillText("aespa / IVE / ITZY", 0, 117);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, tau);
    ctx.fill();
    ctx.fillStyle = "#eee1ca";
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, tau);
    ctx.fill();
  });
  sticker.transparent = false;
  part(record, new CircleGeometry(64, 120), sticker, 0, 0, 3);
  return record;
}

export function gamepad() {
  const pad = new Group();
  const shell = new Shape();
  shell.moveTo(-84, 60);
  shell.lineTo(84, 60);
  shell.bezierCurveTo(157, 60, 163, -75, 104, -73);
  shell.bezierCurveTo(70, -73, 69, -44, 46, -44);
  shell.lineTo(-46, -44);
  shell.bezierCurveTo(-69, -44, -70, -73, -104, -73);
  shell.bezierCurveTo(-163, -75, -157, 60, -84, 60);
  for (const [z, d, c] of [
    [-22, 7, 0x939087],
    [-12, 4, black],
    [-6, 14, cream],
  ]) {
    const geometry = new ExtrudeGeometry(shell, {
      depth: d,
      bevelThickness: 5,
      bevelSize: 5,
      bevelSegments: 5,
      curveSegments: 24,
    });
    part(pad, geometry, c, 0, 0, z);
  }
  for (const side of [-1, 1]) box(pad, black, 77 * side, 59, 1, 63, 16, 22, 6);
  dial(pad, 0xb1aba1, -85, 0, 14, 42, 3);
  dial(pad, 0xdcd6c9, -85, 0, 16, 39, 3);
  box(pad, black, -85, 0, 21, 62, 21, 12, 3);
  box(pad, black, -85, 0, 21, 21, 62, 12, 3);
  dial(pad, 0x292826, -85, 0, 27, 8, 2);
  dial(pad, 0x4a4845, 85, 0, 14, 48, 2);
  for (const [i, [x, y]] of [
    [61, 0],
    [85, 23],
    [109, 0],
    [85, -23],
  ].entries()) {
    dial(pad, 0x161514, x, y, 16, 13, 4);
    dial(pad, enamel(i < 2 ? 0xb9b7af : scarlet, 0.26), x, y, 21, 11, 10);
  }
  for (const x of [-15, 15])
    box(pad, black, x, -13, 17, 22, 7, 8, 3).rotation.z = 0.42;
  lettering(pad, "SEREIN", "#232323", 0, 21, 13.3, 66, 13);
  lettering(pad, "SELECT   START", "#3e3933", 0, -29, 13.3, 60, 6);
  box(pad, black, 0, 65, 0, 13, 21, 13, 2);
  cable(
    pad,
    [
      [0, 70, 0],
      [13, 101, -2],
      [93, 116, -8],
      [136, 151, -18],
      [119, 187, -30],
      [78, 167, -32],
      [98, 112, -42],
      [167, 87, -53],
      [191, 40, -69],
      [159, -6, -79],
      [86, 0, -85],
    ],
    4.4,
    black,
  );
  return pad;
}
