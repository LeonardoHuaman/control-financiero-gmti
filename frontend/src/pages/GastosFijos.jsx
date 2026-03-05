import { useEffect, useState } from "react";
import api from "../api/api";
import Modal from "../components/Modal";
import { formatMoney } from "../utils/format";
import { Pencil, Trash2, Plus } from "lucide-react";

export default function GastosFijos() {
    const [data, setData] = useState([]);
    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        nombre: "",
        descripcion: "PLANILLA",
        monto_base: "",
        dia_pago: "",
        periodicidad: "Mensual",
    };

    const [form, setForm] = useState(emptyForm);

    const load = () => {
        api.get("/gastos-fijos/").then((r) => setData(r.data));
    };

    useEffect(load, []);

    const nuevo = () => {
        setEditingId(null);
        setForm(emptyForm);
        setOpen(true);
    };

    const editar = (g) => {
        setEditingId(g.id);
        setForm({
            nombre: g.nombre,
            descripcion: g.descripcion,
            monto_base: g.monto_base,
            dia_pago: g.dia_pago,
            periodicidad: g.periodicidad,
        });
        setOpen(true);
    };

    const eliminar = (id) => {
        if (!confirm("¿Eliminar este gasto fijo?")) return;
        api.delete(`/gastos-fijos/${id}`).then(load);
    };

    const submit = () => {
        const req = editingId
            ? api.put(`/gastos-fijos/${editingId}`, form)
            : api.post("/gastos-fijos/", form);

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
                    Gastos Fijos
                </h2>

                <button
                    onClick={nuevo}
                    className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded"
                >
                    <Plus size={16} />
                    Nuevo gasto
                </button>
            </div>

            {/* TABLA */}
            <div className="bg-white p-6 rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Monto base</th>
                            <th>Día de pago</th>
                            <th>Periodicidad</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((g) => (
                            <tr key={g.id} className="border-b">
                                <td>{g.nombre}</td>
                                <td>{g.descripcion}</td>
                                <td>S/ {formatMoney(g.monto_base)}</td>
                                <td>{g.dia_pago}</td>
                                <td>{g.periodicidad}</td>
                                <td className="flex gap-2 py-2">
                                    <button
                                        onClick={() => editar(g)}
                                        className="p-2 rounded bg-blue-50 text-blue-600 hover:bg-blue-100"
                                        title="Editar"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        onClick={() => eliminar(g.id)}
                                        className="p-2 rounded bg-red-50 text-red-600 hover:bg-red-100"
                                        title="Eliminar"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL */}
            {open && (
                <Modal
                    title={editingId ? "Editar Gasto Fijo" : "Registrar Gasto Fijo"}
                    onClose={() => setOpen(false)}
                >
                    <div className="space-y-3">
                        <input
                            placeholder="Nombre"
                            className="w-full border p-2 rounded"
                            value={form.nombre}
                            onChange={(e) =>
                                setForm({ ...form, nombre: e.target.value })
                            }
                        />

                        <select
                            className="w-full border p-2 rounded"
                            value={form.descripcion}
                            onChange={(e) =>
                                setForm({ ...form, descripcion: e.target.value })
                            }
                        >
                            <option>PLANILLA</option>
                            <option>SERVICIO</option>
                            <option>OTROS</option>
                        </select>

                        {/* MONTO — IGUAL QUE ESTADO DE CUENTA */}
                        <input
                            type="number"
                            placeholder="Monto base"
                            className="w-full border p-2 rounded"
                            value={form.monto_base}
                            onChange={(e) =>
                                setForm({ ...form, monto_base: e.target.value })
                            }
                        />

                        <input
                            type="number"
                            placeholder="Día de pago (1–31)"
                            className="w-full border p-2 rounded"
                            min={1}
                            max={31}
                            value={form.dia_pago}
                            onChange={(e) =>
                                setForm({ ...form, dia_pago: e.target.value })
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
