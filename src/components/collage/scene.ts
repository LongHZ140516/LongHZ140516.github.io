import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
  type MeshBasicMaterial,
} from "three";
import { createExpressions } from "./expressions";
import { gamepad, television, vinyl } from "./models";
import { createPortrait } from "./portrait";

// Poses are measured on a 720 by 560 poster. Keep separate depth planes even
// when the two items crossing in a transition have overlapping silhouettes.
type Pose = [number, number, number, number, number, number, number];
const layouts: Pose[][] = [
  [
    [-86, -7, 0, 1.03, 0.19, -0.29, 0.13],
    [141, 84, -240, 1.02, 0.05, -0.24, -0.23],
    [108, -139, 240, 1.03, 0.3, 0.18, -0.31],
  ],
  [
    [141, 43, -240, 0.72, 0.17, 0.32, -0.15],
    [-84, 20, 0, 1.37, 0.16, -0.16, 0.12],
    [117, -137, 240, 0.93, 0.25, -0.18, -0.28],
  ],
  [
    [-119, 57, 0, 0.77, 0.15, -0.29, 0.14],
    [88, 65, -240, 0.94, 0.13, 0.22, -0.18],
    [-27, -89, 240, 1.38, 0.26, -0.18, 0.21],
  ],
];

export function mountScene(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  manga: HTMLImageElement,
  onPick: (index: number) => void,
  onReady: (ready: boolean) => void,
) {
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const camera = new OrthographicCamera(-360, 360, 280, -280, 1, 2000);
  camera.position.z = 1000;
  const scene = new Scene();
  const main = new DirectionalLight(0xfff9ef, 2.25);
  main.position.set(-5, 8, 6);
  const rim = new DirectionalLight(0xfff2df, 1.45);
  rim.position.set(2, 3, -4);
  scene.add(main, rim, new HemisphereLight(0xfffdf8, 0xd1c6b5, 1.64));

  const portrait = createPortrait(manga);
  const items = [television(portrait.map), vinyl(), gamepad()];
  const pointer = new Vector2();
  const tilt = new Vector2();
  const ray = new Raycaster();
  scene.add(...items);
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  // Update the pose and cancel pending cels together in the change handler.
  let reduceMotion = preference.matches;
  let current = 0;
  let start = 0;
  let frame = 0;
  let from = layouts[0];
  let motion = false;
  let visible = false;
  let ready = false;
  let spin = 0;
  let spinFrom = 0;
  let spinTo = 0;
  let poses = layouts[0];
  let scrollTurn = 0;
  let overTV = false;
  const expressions = createExpressions((frame) => {
    portrait.paint(frame);
    request();
  });

  function syncExpressions() {
    if (!ready || !visible || document.hidden || reduceMotion) {
      overTV = false;
      expressions.setMode("paused");
    } else {
      portrait.loadEyes();
      expressions.setMode(current === 0 ? "foreground" : "background");
    }
  }

  function followScroll() {
    if (!visible || reduceMotion) return;
    const bounds = canvas.getBoundingClientRect();
    // The record only starts turning once the poster reaches the top edge.
    const exit = Math.min(1, Math.max(0, (88 - bounds.top) / bounds.height));
    const angle = -exit * Math.PI;
    if (scrollTurn !== angle) {
      scrollTurn = angle;
      request();
    }
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || gl.isContextLost()) return;
    const t =
      motion && !reduceMotion
        ? Math.min(1, Math.max(0, (now - start) / 780))
        : 1;
    const eased = 1 - (1 - t) ** 4;
    const lift = Math.sin(Math.PI * t);
    tilt.lerp(pointer, reduceMotion ? 1 : 0.13);
    spin = spinFrom + (spinTo - spinFrom) * (1 - (1 - t) ** 3);
    poses = layouts[current].map((target, i) => {
      const pose = target.map(
        (end, j) => from[i][j] + (end - from[i][j]) * eased,
      ) as Pose;
      const [x, y, z, scale, rx, ry, rz] = pose;
      const object = items[i];
      const weight = i === current ? 1 : 0.38;
      object.position.set(
        x + tilt.x * 12 * weight,
        y + tilt.y * 10 * weight + lift * (i === current ? 15 : -14),
        z,
      );
      object.rotation.set(
        rx - tilt.y * 0.19 * weight,
        ry + tilt.x * 0.26 * weight,
        rz +
          lift * (i === current ? 0.11 : -0.08) +
          (i === 1 ? spin + scrollTurn : 0),
        "ZXY",
      );
      object.scale.setScalar(scale);
      return pose;
    });
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      syncExpressions();
      onReady(true);
    }
    if (t < 1 || tilt.distanceTo(pointer) > 0.001) request();
  }

  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }

  function select(index: number, animate = true) {
    from = poses;
    current = index;
    start = performance.now();
    motion = animate;
    spinFrom = spin;
    spinTo = animate ? (index === 1 ? Math.PI * 2 : 0) : 0;
    syncExpressions();
    if (animate && index === 0) expressions.wink(380);
    request();
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio);
    renderer.setSize(
      Math.round(canvas.clientWidth * dpr),
      Math.round(canvas.clientHeight * dpr),
      false,
    );
    followScroll();
    request();
  }

  function hit(event: PointerEvent | MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const p = new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    if (!reduceMotion && event.type === "pointermove") {
      pointer.copy(p);
      request();
    }
    ray.setFromCamera(p, camera);
    const first = ray.intersectObjects(items)[0];
    return first ? items.findIndex((item) => item === first.object.parent) : -1;
  }

  function rest() {
    overTV = false;
    pointer.set(0, 0);
    request();
  }

  const events = new AbortController();
  const opts = { signal: events.signal };
  const dimensions = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncExpressions();
    followScroll();
    request();
  });
  dimensions.observe(canvas);
  // Keep the still visible while WebGL compiles the first frame's shaders.
  renderer.compileAsync(scene, camera).then(() => {
    if (!events.signal.aborted) viewport.observe(canvas);
  });
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const index = hit(event);
      canvas.style.cursor = index >= 0 ? "pointer" : "default";
      if (index === 0 && !overTV) expressions.wink();
      overTV = index === 0;
    },
    opts,
  );
  canvas.addEventListener("pointerleave", rest, opts);
  canvas.addEventListener(
    "click",
    (event) => {
      const index = hit(event);
      if (index >= 0)
        onPick(index === current ? (index + 1) % items.length : index);
    },
    opts,
  );
  window.addEventListener("scroll", followScroll, { ...opts, passive: true });
  preference.addEventListener(
    "change",
    (event) => {
      reduceMotion = event.matches;
      scrollTurn = 0;
      syncExpressions();
      followScroll();
      rest();
    },
    opts,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      syncExpressions();
      request();
    },
    opts,
  );
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      ready = false;
      syncExpressions();
      onReady(false);
    },
    opts,
  );
  canvas.addEventListener("webglcontextrestored", resize, opts);
  resize();

  return {
    select,
    wink: expressions.wink,
    dispose() {
      ready = false;
      expressions.setMode("paused");
      cancelAnimationFrame(frame);
      events.abort();
      dimensions.disconnect();
      viewport.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          const material: MeshBasicMaterial | MeshStandardMaterial =
            obj.material;
          material.map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
