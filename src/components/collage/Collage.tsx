import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  GameController,
  Television,
  VinylRecord,
} from "@phosphor-icons/react";
import type { mountScene } from "./scene";
import "./collage.css";

const channels = [
  { name: "Anime", icon: Television, id: "anime" },
  { name: "K-pop", icon: VinylRecord, id: "kpop" },
  { name: "Games", icon: GameController, id: "games" },
];

export const Collage = memo(function Collage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountScene>>(null);
  const [selected, setSelected] = useState(0);
  const [ready, setReady] = useState(false);
  const channel = channels[selected];

  useEffect(() => {
    const surface = canvas.current!;
    const gl = surface.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) return;
    let active = true;
    const image = new Image();
    image.src = "/assets/collage/kana-crt.webp";
    Promise.all([import("./scene"), image.decode(), document.fonts.ready])
      .then(([module]) => {
        if (!active) return;
        scene.current = module.mountScene(
          surface,
          gl,
          image,
          setSelected,
          setReady,
        );
        scene.current.select(Number(surface.dataset.index), false);
      })
      .catch(() => {
        if (active) setReady(false);
      });
    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.select(selected);
  }, [selected]);

  return (
    <figure className="collage" aria-label="My interests">
      <div className="collage-art" data-channel={channel.id}>
        <div className="print-dots" aria-hidden="true" />
        <div className="print-burst" aria-hidden="true" />
        <div className="print-tape" aria-hidden="true" />
        {!ready && (
          <img
            className="collage-still"
            alt=""
            fetchPriority="high"
            width="720"
            height="560"
            src={`/assets/collage/${channel.id}.webp`}
          />
        )}
        <canvas
          ref={canvas}
          data-index={selected}
          width="720"
          height="560"
          aria-label="Kana Arima on a vintage television, a translucent K-pop record and a game controller. Use the buttons below to bring an object forward."
        />
      </div>
      <figcaption className="collage-controls">
        <div role="group" aria-label="Bring an object forward">
          {channels.map(({ name, icon: Icon }, index) => (
            <button
              type="button"
              key={name}
              aria-pressed={index === selected}
              onClick={() => {
                if (index === 0 && selected === 0) scene.current?.wink();
                else setSelected(index);
              }}
            >
              <Icon size={18} weight="bold" aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
        <a
          href={`#picks-${channel.id}`}
          aria-label={`My picks for ${channel.name}`}
        >
          My picks <ArrowDownRight size={16} weight="bold" />
        </a>
      </figcaption>
    </figure>
  );
});
