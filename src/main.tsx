import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import "./theme/theme.css";
import { applyThemeTokens } from "./theme/applyTheme";
import { applyGameLanguage } from "./localization/languageStore";
import { setupTaskBlastRuntimeBridge } from "./integration/runtimeConfigBridge";
import { applyColorBlindMode } from "./theme/colorBlindTheme";

applyThemeTokens();
applyGameLanguage("en");
applyColorBlindMode("none", 0);

setupTaskBlastRuntimeBridge({
  applyLanguage: applyGameLanguage,
  applyColorBlindMode,
});

window.applyGameLanguage = applyGameLanguage;
window.applyColorBlindMode = applyColorBlindMode;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
