import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "@phosphor-icons/react";
import "./opening.css";

const seenKey = "serein-intro-seen";
const reduceMotion = "(prefers-reduced-motion: reduce)";

function firstVisit() {
  if (
    typeof window === "undefined" ||
    window.location.hash ||
    window.scrollY > 0 ||
    matchMedia(reduceMotion).matches
  )
    return false;
  try {
    return !sessionStorage.getItem(seenKey);
  } catch {
    // Avoid repeatedly playing the cover when storage is disabled.
    return false;
  }
}

export function Opening({ alias, name }: { alias: string; name: string }) {
  const [show, setShow] = useState(firstVisit);

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      /* Manual playback also works in restricted browsers. */
    }

    const dismiss = () => setShow(false);
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    window.addEventListener("keydown", dismiss, options);
    window.addEventListener("wheel", dismiss, options);
    window.addEventListener("scroll", dismiss, options);
    window.addEventListener("touchmove", dismiss, options);
    window.addEventListener("pagehide", dismiss, options);
    matchMedia(reduceMotion).addEventListener("change", dismiss, options);
    const limit = window.setTimeout(dismiss, 2500);
    return () => {
      events.abort();
      window.clearTimeout(limit);
    };
  }, [show]);

  return (
    <>
      <button
        type="button"
        className="replay"
        aria-label="Replay intro"
        title="Replay intro"
        onClick={() => setShow(true)}
      />
      <span className="static-mark" aria-hidden="true" />
      {show &&
        createPortal(
          <button
            type="button"
            className="opening"
            aria-label="Skip intro"
            onClick={() => setShow(false)}
            onAnimationEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                event.animationName === "cover-cut"
              )
                setShow(false);
            }}
          >
            <span className="cover-art" aria-hidden="true">
              <span className="cover-dots" />
              <span className="cover-panel">
                <span className="cover-portrait">
                  <img
                    src="/assets/collage/kana-crt.webp"
                    alt=""
                    width="800"
                    height="600"
                    fetchPriority="high"
                  />
                  <img
                    className="cover-eye cover-blink"
                    src="/assets/collage/kana-blink.webp"
                    alt=""
                    width="300"
                    height="250"
                  />
                  <img
                    className="cover-eye cover-wink"
                    src="/assets/collage/kana-wink.webp"
                    alt=""
                    width="300"
                    height="250"
                  />
                </span>
                <span className="cover-spark" />
              </span>
              <span className="cover-type">
                {Array.from(alias).map((letter, index) => (
                  <span
                    key={index}
                    style={{ animationDelay: `${140 + index * 44}ms` }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
              <span className="cover-mark" />
              <span className="cover-credit">{name}</span>
            </span>
            <span className="cover-skip">
              Skip <ArrowRight size={16} aria-hidden="true" />
            </span>
          </button>,
          document.body,
        )}
    </>
  );
}
