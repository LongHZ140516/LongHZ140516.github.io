import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import type { NewsItem } from "../content/types";
import { useHorizontalScrollbar } from "./useHorizontalScrollbar";

interface RecentUpdatesProps {
  items: NewsItem[];
}

export function RecentUpdates({ items }: RecentUpdatesProps) {
  const {
    listRef,
    scrollbarRef,
    thumbRef,
    handlePointerDown,
    handlePointerMove,
    finishPointerDrag,
    handleScrollbarKeyDown,
  } = useHorizontalScrollbar(items.length);

  function step(direction: number) {
    const list = listRef.current;
    const card = list?.firstElementChild;
    if (!list || !card) return;
    const max = list.scrollWidth - list.clientWidth;
    const atEnd = direction > 0 && list.scrollLeft >= max - 1;
    const atStart = direction < 0 && list.scrollLeft <= 1;
    const width = card.getBoundingClientRect().width;
    const left = atEnd
      ? 0
      : atStart
        ? max
        : list.scrollLeft + direction * width;
    list.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section className="news-strip" aria-labelledby="news-heading">
      <div className="page-shell news-layout">
        <div className="news-heading">
          <h2 id="news-heading">Recent updates</h2>
          {items.length > 1 && (
            <div className="news-arrows">
              <button
                type="button"
                aria-label="Previous update"
                aria-controls="recent-updates-list"
                onClick={() => step(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next update"
                aria-controls="recent-updates-list"
                onClick={() => step(1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
        <div className="news-scroll-shell">
          <div
            className="news-list"
            id="recent-updates-list"
            aria-label="All recent updates"
            ref={listRef}
          >
            {items.map((item) => (
              <a
                key={item.href}
                title={item.date ? `${item.date} · ${item.title}` : item.title}
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                {item.venue ? (
                  <strong>
                    {item.venue} / {item.distinction ?? "Accepted"}
                  </strong>
                ) : (
                  <time>{item.date}</time>
                )}
                <span>{item.title}</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </a>
            ))}
          </div>
          <div
            className="news-scrollbar"
            role="scrollbar"
            aria-label="Scroll recent updates"
            aria-controls="recent-updates-list"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={0}
            aria-valuenow={0}
            ref={scrollbarRef}
            tabIndex={0}
            hidden
            onKeyDown={handleScrollbarKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            onLostPointerCapture={finishPointerDrag}
          >
            <span className="news-scrollbar__thumb" ref={thumbRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
