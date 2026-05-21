import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initApiKey } from "./lib/apiKeyStore";

// Restore API key from session storage on load
initApiKey();

createRoot(document.getElementById("root")!).render(<App />);
