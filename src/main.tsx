import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./styles.css";

document.fonts?.load("500 20px Caveat").catch(() => {});

// Al recargar se empieza arriba: la caída del sobre depende del scroll.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

createRoot(document.getElementById("root")!).render(<App />);
