import "@fontsource/bitter/latin-700.css";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/spectral/latin-400.css";
import "@fontsource/spectral/latin-400-italic.css";
import { createRoot } from "react-dom/client";
import "../index.css";
import { CardGallery } from "./CardGallery";

// Page de développement seulement : gallery.html n'est pas une entrée du build.
const root = document.getElementById("app");
if (!root) throw new Error("No app element found");
createRoot(root).render(<CardGallery />);
