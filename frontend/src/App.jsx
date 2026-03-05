import { Routes, Route } from "react-router-dom";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";

import Dashboard from "./pages/Dashboard";
import Movimientos from "./pages/Movimientos";
import Deudas from "./pages/Deudas";
import GastosFijos from "./pages/GastosFijos";
import Rendiciones from "./pages/Rendiciones";
import RendicionDetalle from "./pages/RendicionDetalle";

export default function App() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/movimientos" element={<Movimientos />} />
            <Route path="/deudas" element={<Deudas />} />
            <Route path="/gastos-fijos" element={<GastosFijos />} />
            <Route path="/rendiciones" element={<Rendiciones />} />
            <Route path="/rendiciones/:id" element={<RendicionDetalle />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
