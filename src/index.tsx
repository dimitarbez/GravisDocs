import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App"
import { legacyHashPath } from "@/lib/site"
import "@fontsource-variable/space-grotesk"
import "./index.css"

const base = import.meta.env.BASE_URL
if ([base, base.slice(0, -1)].includes(location.pathname)) {
  const legacyPath = legacyHashPath(location.hash)
  if (legacyPath) history.replaceState(history.state, "", base + legacyPath.slice(1))
}

const root = document.getElementById("root")!
const app = (
  <StrictMode>
    <BrowserRouter basename={base}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

if (!location.search && root.dataset.page === location.pathname) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
