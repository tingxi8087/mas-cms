import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "paper-ink/style.css";
import "./global.less";
import Guide from "./views/Guide";

// Preserve bookmarks to examples published before the demo moved under demo/.
const hash = window.location.hash;
if (hash.startsWith("#/") && hash.length > 2 && !hash.startsWith("#/#")) {
  window.location.replace("./demo/" + (hash === "#/demo" ? "" : hash));
} else {
  createRoot(document.getElementById("root")!).render(<HashRouter><Guide /></HashRouter>);
}
