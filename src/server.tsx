import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { Compact } from "./components/Compact.tsx";
import { Home } from "./components/Home.tsx";

export function renderPage(page: "home" | "compact") {
  const Page = page === "home" ? Home : Compact;
  return renderToString(
    <StrictMode>
      <Page />
    </StrictMode>,
  );
}
