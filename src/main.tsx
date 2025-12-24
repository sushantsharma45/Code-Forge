import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Initialize theme on app startup
const stored = localStorage.getItem('theme');
const isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
if (isDark) {
  document.documentElement.classList.add('dark');
  document.documentElement.classList.remove('light');
  document.body.classList.remove('light');
} else {
  document.documentElement.classList.remove('dark');
  document.documentElement.classList.add('light');
  document.body.classList.add('light');
}
document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

createRoot(document.getElementById("root")!).render(<App />);
