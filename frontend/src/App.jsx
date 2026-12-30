// App.jsx = the "map" of the website: which URL shows which page.
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import Home from "./pages/Home.jsx";
import NewSimulation from "./pages/NewSimulation.jsx";
import SimulationDetail from "./pages/SimulationDetail.jsx";
import History from "./pages/History.jsx";
import Compare from "./pages/Compare.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewSimulation />} />
        <Route path="/simulations/:id" element={<SimulationDetail />} />
        <Route path="/history" element={<History />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="*" element={<p className="p-8">Page not found.</p>} />
      </Route>
    </Routes>
  );
}
