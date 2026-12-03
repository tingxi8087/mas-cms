import ReactDOM from "react-dom/client";
import "paper-ink/style.css";
import "./global.less";
import { initializeDemoAccess } from "./router/routerGuard";
import App from "./App";

initializeDemoAccess();
const container = document.getElementById("root");
if (container) ReactDOM.createRoot(container).render(<App />);
