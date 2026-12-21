export type Expression = "open" | "half" | "closed" | "blink" | "wink";
type Mode = "paused" | "background" | "foreground";

// Each pair gives the cel and its exposure in milliseconds.
type Sequence = [Expression, number][];
const blink: Sequence = [
  ["half", 50],
  ["closed", 85],
  ["half", 65],
];
const wink: Sequence = [
  ["blink", 65],
  ["wink", 430],
  ["blink", 75],
];

export function createExpressions(paint: (frame: Expression) => void) {
  let mode: Mode = "paused";
  let timer: ReturnType<typeof setTimeout>;
  let nextWink = 0;

  function rest() {
    paint("open");
    if (mode === "foreground") {
      timer = setTimeout(() => play(blink), 5000 + Math.random() * 5000);
    }
  }

  function play(sequence: Sequence, index = 0) {
    if (index === sequence.length) return rest();
    const [frame, duration] = sequence[index];
    paint(frame);
    timer = setTimeout(() => play(sequence, index + 1), duration);
  }

  return {
    setMode(next: Mode) {
      if (mode === next) return;
      mode = next;
      nextWink = 0;
      clearTimeout(timer);
      rest();
    },
    wink(delay = 0) {
      const now = performance.now();
      if (mode === "paused" || now < nextWink) return;
      nextWink = now + delay + 1500;
      clearTimeout(timer);
      if (delay) timer = setTimeout(() => play(wink), delay);
      else play(wink);
    },
  };
}
