import { useEffect, useRef } from "react";
import { projectImage, sizeOf } from "../lib/content.ts";
import type { Project } from "../lib/types.ts";
import { colours } from "./common.tsx";

export interface Enlarged {
  project: Project;
  image: number;
}

export function Lightbox({ open, onChange }: { open: Enlarged | null; onChange: (next: Enlarged | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = open !== null;

  useEffect(() => {
    if (isOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [isOpen]);

  const images = open?.project.images ?? [];
  const image = open ? images[open.image] : undefined;
  const move = (by: number) => {
    if (open && images.length > 1) onChange({ ...open, image: (open.image + by + images.length) % images.length });
  };

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      style={open ? colours(open.project) : undefined}
      aria-label={open ? `${open.project.name} pictures` : undefined}
      onClose={() => onChange(null)}
      onClick={(event) => event.target === event.currentTarget && onChange(null)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
    >
      {image && (
        <figure>
          <img src={projectImage(image.src)} {...sizeOf(image.src)} alt={image.alt} />
          <figcaption>{image.alt}</figcaption>
          <div className="lightbox-controls">
            {images.length > 1 && (
              <>
                <button type="button" className="round" aria-label="Previous picture" onClick={() => move(-1)}>
                  ←
                </button>
                <button type="button" className="round" aria-label="Next picture" onClick={() => move(1)}>
                  →
                </button>
              </>
            )}
            <button type="button" className="button" onClick={() => onChange(null)}>
              Close
            </button>
          </div>
        </figure>
      )}
    </dialog>
  );
}
