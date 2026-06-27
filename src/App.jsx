import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import TeamIndex from "./pages/TeamIndex";
import TeamOverview from "./pages/TeamOverview";
import TeamSeason from "./pages/TeamSeason";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/teams" replace />} />
          <Route path="/teams" element={<TeamIndex />} />
          <Route path="/teams/:slug" element={<TeamOverview />} />
          <Route path="/teams/:slug/:season" element={<TeamSeason />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
