import { StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

export function mount(Page: ComponentType) {
  const root = document.getElementById("root")!;
  const page = (
    <StrictMode>
      <Page />
    </StrictMode>
  );
  // Built pages already contain their HTML. The dev server starts empty.
  if (root.firstElementChild) hydrateRoot(root, page);
  else createRoot(root).render(page);
}
