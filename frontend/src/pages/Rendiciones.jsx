import { useEffect, useState } from "react";
import api from "../api/api";
import { Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatMoney } from "../utils/format";

export default function Rendiciones() {
    const [data, setData] = useState([]);
    const navigate = useNavigate();

    const load = () => {
        api.get("/rendiciones/").then(r => setData(r.data));
    };

    useEffect(load, []);

    const crear = () => {
        api.post("/rendiciones/", {
            fecha: new Date().toISOString().slice(0, 10),
            titulo: "Nueva rendición"
        }).then(() => {
            load(); // 🔴 ESTO ES CLAVE
        });
    };

    const eliminar = (id) => {
        if (!confirm("¿Eliminar esta rendición?")) return;
        api.delete(`/rendiciones/${id}`).then(load);
    };

    return (
        <>
            {/* HEADER */}
            <div className="flex justify-between mb-4">
                <h2 className="text-lg font-semibold text-[var(--color-primary)]">
                    Rendición de Cuentas
                </h2>

                <button
                    onClick={crear}
                    className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded"
                >
                    <Plus size={16} />
                    Nueva rendición
                </button>
            </div>

            {/* CARDS */}
            {data.length === 0 ? (
                <p className="text-gray-500 text-sm">
                    No hay rendiciones registradas.
                </p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {data.map(r => (
                        <div
                            key={r.id}
                            className="bg-white p-5 rounded-xl shadow border-l-4 border-[var(--color-primary)] cursor-pointer"
                            onClick={() => navigate(`/rendiciones/${r.id}`)}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-semibold">{r.titulo}</h4>
                                    <p className="text-xs text-gray-500">
                                        {r.fecha}
                                    </p>
                                </div>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        eliminar(r.id);
                                    }}
                                    className="p-2 rounded bg-red-50 text-red-600"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <p className="mt-3 text-sm text-gray-500">
                                Saldo
                            </p>
                            <p className={`text-xl font-bold ${r.saldo < 0 ? "text-red-600" : "text-green-600"}`}>
                                S/ {formatMoney(r.saldo)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
