import { useEffect, useState } from "react";
import api from "../api/api";
import Modal from "../components/Modal";
import { formatMoney } from "../utils/format";
import { Pencil, Trash2, Plus } from "lucide-react";

export default function Deudas() {
    const [data, setData] = useState([]);
    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        acreedor: "",
        monto_original: "",
        interes: "",
        periodicidad: "Mensual",
        prioridad: "Media"
    };

    const [form, setForm] = useState(initialForm);



    const load = () => {
        api.get("/deudas/").then((r) => setData(r.data));
    };

    useEffect(load, []);

    const nueva = () => {
        setEditingId(null);
        setForm(initialForm);
        setOpen(true);
    };


    const editar = (d) => {
        setEditingId(d.id);
        setForm({
            acreedor: d.acreedor,
            monto_original: d.monto_original,
            interes: d.interes,
            periodicidad: d.periodicidad,
            prioridad: d.prioridad
        });
        setOpen(true);
    };


    const eliminar = (id) => {
        if (!confirm("¿Eliminar esta deuda?")) return;
        api.delete(`/deudas/${id}`).then(load);
    };

    const submit = () => {
        const req = editingId
            ? api.put(`/deudas/${editingId}`, form)
            : api.post("/deudas", form);

        req.then(() => {
            setOpen(false);
            setEditingId(null);
            setForm(emptyForm);
            load();
        });
    };

    return (
        <>
            {/* HEADER */}
            <div className="flex justify-between mb-4">
                <h2 className="text-lg font-semibold text-[var(--color-primary)]">
                    Deudas
                </h2>

                <button
                    onClick={nueva}
                    className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded"
                >
                    <Plus size={16} />
                    Nueva deuda
                </button>
            </div>

            {/* CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {data.map((d) => (
                    <div
                        key={d.id}
                        className="bg-white p-5 rounded-xl shadow border-l-4 border-[var(--color-primary)]"
                    >
                        <div className="flex justify-between items-start">
                            <h4 className="font-semibold">{d.acreedor}</h4>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => editar(d)}
                                    className="p-2 rounded bg-blue-50 text-blue-600 hover:bg-blue-100"
                                    title="Editar"
                                >
                                    <Pencil size={16} />
                                </button>

                                <button
                                    onClick={() => eliminar(d.id)}
                                    className="p-2 rounded bg-red-50 text-red-600 hover:bg-red-100"
                                    title="Eliminar"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        <p className="mt-2 text-sm text-gray-500">Monto</p>
                        <p className="text-xl font-bold">
                            S/ {formatMoney(d.monto_original)}
                        </p>

                        <p className="text-sm mt-1">Interés: {d.interes}%</p>
                        <p className="text-sm">Periodicidad: {d.periodicidad}</p>
                        <p className={`text-xs mt-2 ${d.prioridad === "Alta"
                            ? "text-red-600"
                            : d.prioridad === "Media"
                                ? "text-yellow-600"
                                : "text-green-600"
                            }`}>
                            Prioridad: {d.prioridad}
                        </p>

                    </div>
                ))}
            </div>

            {/* MODAL */}
            {open && (
                <Modal
                    title={editingId ? "Editar Deuda" : "Registrar Deuda"}
                    onClose={() => setOpen(false)}
                >
                    <div className="space-y-3">
                        <input
                            placeholder="Acreedor"
                            className="w-full border p-2 rounded"
                            value={form.acreedor}
                            onChange={(e) =>
                                setForm({ ...form, acreedor: e.target.value })
                            }
                        />

                        {/* MONTO — IGUAL QUE ESTADO DE CUENTA */}
                        <input
                            type="number"
                            placeholder="Monto"
                            className="w-full border p-2 rounded"
                            value={form.monto_original}
                            onChange={(e) =>
                                setForm({ ...form, monto_original: e.target.value })
                            }
                        />

                        <input
                            type="number"
                            placeholder="Interés %"
                            className="w-full border p-2 rounded"
                            value={form.interes}
                            onChange={(e) =>
                                setForm({ ...form, interes: e.target.value })
                            }
                        />

                        <select
                            className="w-full border p-2 rounded"
                            value={form.periodicidad}
                            onChange={(e) =>
                                setForm({ ...form, periodicidad: e.target.value })
                            }
                        >
                            <option>Mensual</option>
                            <option>Quincenal</option>
                            <option>Bimestral</option>
                            <option>Semestral</option>
                        </select>

                        <select
                            className="w-full border p-2 rounded"
                            value={form.prioridad}
                            onChange={e => setForm({ ...form, prioridad: e.target.value })}
                        >
                            <option>Alta</option>
                            <option>Media</option>
                            <option>Baja</option>
                        </select>


                        <button
                            onClick={submit}
                            className="w-full bg-[var(--color-primary)] text-white py-2 rounded"
                        >
                            {editingId ? "Actualizar" : "Guardar"}
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}
