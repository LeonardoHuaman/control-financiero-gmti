import { useEffect, useState } from "react";
import api from "../api/api";
import { formatMoney } from "../utils/format";

export default function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get("/dashboard/").then(r => setData(r.data));
    }, []);

    if (!data) return null;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card title="Saldo" value={`S/ ${formatMoney(data.saldo)}`} />
                <Card title="Ingresos" value={`S/ ${formatMoney(data.ingresos)}`} color="green" />
                <Card title="Egresos" value={`S/ ${formatMoney(data.egresos)}`} color="red" />
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
                <h2 className="font-semibold mb-4">Deudas Prioritarias</h2>

                {data.deudas_prioritarias.length === 0 ? (
                    <p className="text-gray-500 text-sm">No hay deudas prioritarias.</p>
                ) : (
                    <ul className="space-y-2">
                        {data.deudas_prioritarias.map(d => (
                            <li
                                key={d.id}
                                className="flex justify-between border-b pb-2"
                            >
                                <span>{d.acreedor}</span>
                                <span className="font-semibold text-red-600">
                                    S/ {formatMoney(d.monto_original)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

function Card({ title, value, color }) {
    const colorClass =
        color === "green"
            ? "border-green-500 text-green-600"
            : color === "red"
                ? "border-red-500 text-red-600"
                : "border-[var(--color-primary)] text-[var(--color-primary)]";

    return (
        <div className={`bg-white p-6 rounded-xl shadow border-l-4 ${colorClass}`}>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
        </div>
    );
}
