import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createExpressions, type Expression } from "./expressions";

describe("television expressions", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("blinks both eyes briefly at intervals only in the foreground", () => {
    const frames: Expression[] = [];
    const eyes = createExpressions((frame) => frames.push(frame));
    eyes.setMode("foreground");
    vi.advanceTimersByTime(4999);
    expect(frames).toEqual(["open"]);
    vi.advanceTimersToNextTimer();
    expect(performance.now()).toBeLessThanOrEqual(10000);
    vi.advanceTimersByTime(200);
    expect(frames).toEqual(["open", "half", "closed", "half", "open"]);
    expect(vi.getTimerCount()).toBe(1);
    eyes.setMode("background");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("lets the pointer interrupt a blink without restarting on rapid reentry", () => {
    const frames: Expression[] = [];
    const eyes = createExpressions((frame) => frames.push(frame));
    eyes.setMode("foreground");
    vi.advanceTimersToNextTimer();
    eyes.wink();
    vi.advanceTimersByTime(100);
    eyes.wink();
    vi.advanceTimersByTime(600);
    eyes.wink();
    expect(frames).toEqual(["open", "half", "blink", "wink", "blink", "open"]);
    vi.advanceTimersByTime(1000);
    eyes.wink();
    vi.advanceTimersByTime(100);
    expect(frames.at(-1)).toBe("wink");
  });

  it("opens the eyes and cancels active or delayed frames while paused", () => {
    const paint = vi.fn();
    const eyes = createExpressions(paint);
    eyes.setMode("background");
    eyes.wink();
    vi.advanceTimersByTime(100);
    expect(paint).toHaveBeenLastCalledWith("wink");
    eyes.setMode("paused");
    expect(paint).toHaveBeenLastCalledWith("open");
    vi.advanceTimersByTime(2000);
    eyes.setMode("foreground");
    eyes.wink(380);
    eyes.setMode("paused");
    paint.mockClear();
    eyes.wink();
    vi.advanceTimersByTime(20000);
    expect(paint).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
