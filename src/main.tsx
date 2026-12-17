import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
