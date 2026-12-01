import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./ChristmasTheme.css";

// Seasonal theme is active during December 1–26, 2026.
const seasonalDate = new Date();
if (seasonalDate.getFullYear() === 2026 && seasonalDate.getMonth() === 11 && seasonalDate.getDate() <= 26) {
  document.documentElement.classList.add("everly-christmas");
}
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);