import { isTall, projectImage, sizeOf } from "../lib/content.ts";
import type { Project, ProjectImage } from "../lib/types.ts";
import { Icon } from "./common.tsx";

export type Enlarge = (project: Project, image: number) => void;

function Shot({ image, onClick }: { image: ProjectImage; onClick: () => void }) {
  return (
    <button type="button" className="shot" aria-label={`Enlarge picture: ${image.alt}`} onClick={onClick}>
      <img
        src={projectImage(image.src)}
        {...sizeOf(image.src)}
        alt=""
        style={image.crop ? { aspectRatio: image.crop, objectFit: "cover", objectPosition: "top" } : undefined}
      />
    </button>
  );
}

/**
 * Picks a layout from the pictures themselves: tall ones side by side, a wide one on its own
 * (with a tall second one overlapping its corner), or the icon when there are none.
 */
export function Media({ project, compact = false, enlarge }: { project: Project; compact?: boolean; enlarge: Enlarge }) {
  const images = project.images ?? [];
  const [first, second] = images;
  if (!first) {
    return (
      <div className="media icon-only">
        <Icon src={project.icon} size={180} />
        {project.quote && <p className="quote">{project.quote}</p>}
      </div>
    );
  }
  if (isTall(first)) {
    return (
      <div className="media tall">
        {images.slice(0, 3).map((image, i) => (
          <Shot key={image.src} image={image} onClick={() => enlarge(project, i)} />
        ))}
      </div>
    );
  }
  return (
    <div className="media wide">
      <Shot image={(compact && project.compactImage) || first} onClick={() => enlarge(project, 0)} />
      {second && isTall(second) && <Shot image={second} onClick={() => enlarge(project, 1)} />}
    </div>
  );
}
