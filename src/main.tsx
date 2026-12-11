import ReactDOM from "react-dom/client";
import "paper-ink/style.css";
import "./global.less";
import { currentUser } from "./router/routerGuard";
import { accessStore } from "./store/sys";
import App from "./App";

if (currentUser()) accessStore.list = ["admin"];
const container = document.getElementById("root");
if (container) ReactDOM.createRoot(container).render(<App />);
