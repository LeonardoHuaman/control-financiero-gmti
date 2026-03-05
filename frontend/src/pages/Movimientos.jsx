import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Modal from "../components/Modal";
import { formatMoney } from "../utils/format";
import { Pencil, Trash2, Plus } from "lucide-react";

export default function Movimientos() {
    const navigate = useNavigate();

    const [data, setData] = useState([]);
    const [deudas, setDeudas] = useState([]);
    const [gastosFijos, setGastosFijos] = useState([]);
    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        fecha: "",
        concepto: "",
        tipo: "Ingreso",
        monto: "",
        medio: "BCP",
        responsable: ""
    };

    const [form, setForm] = useState(emptyForm);

    const load = () => {
        api.get("/movimientos/").then(r => setData(r.data));
    };

    useEffect(() => {
        load();
        api.get("/deudas/").then(r => setDeudas(r.data));
        api.get("/gastos-fijos/").then(r => setGastosFijos(r.data));
    }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setOpen(true);
    };

    const openEdit = (m) => {
        setEditingId(m.id);
        setForm({
            fecha: m.fecha,
            concepto: m.concepto,
            tipo: m.tipo,
            monto: m.monto,
            medio: m.medio,
            responsable: m.responsable
        });
        setOpen(true);
    };

    const submit = () => {
        const payload = { ...form, categoria: "manual" };

        const req = editingId
            ? api.put(`/movimientos/${editingId}`, payload)
            : api.post("/movimientos/", payload);

        req.then(() => {
            setOpen(false);
            setForm(emptyForm);
            setEditingId(null);
            load();
        });
    };

    const remove = (id) => {
        if (!confirm("¿Eliminar este movimiento?")) return;
        api.delete(`/movimientos/${id}`).then(load);
    };

    // ✅ Solo redirige si viene de rendición
    const isFromRendicion = (m) =>
        m?.categoria === "rendicion" && m?.referencia_id;

    const goRendicion = (m) => {
        if (!isFromRendicion(m)) return;
        navigate(`/rendiciones/${m.referencia_id}`);
    };

    return (
        <>
            {/* HEADER */}
            <div className="flex justify-between mb-4">
                <h2 className="text-lg font-semibold text-[var(--color-primary)]">
                    Movimientos
                </h2>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded"
                >
                    <Plus size={16} />
                    Nuevo movimiento
                </button>
            </div>

            {/* TABLA */}
            <div className="bg-white p-6 rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th>Fecha</th>
                            <th>Concepto</th>
                            <th>Tipo</th>
                            <th>Monto</th>
                            <th>Medio</th>
                            <th>Resp.</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(m => (
                            <tr key={m.id} className="border-b">
                                <td>{m.fecha}</td>

                                {/* ✅ Concepto clickeable solo si es rendición */}
                                <td>
                                    {isFromRendicion(m) ? (
                                        <button
                                            onClick={() => goRendicion(m)}
                                            className="text-[var(--color-primary)] hover:underline text-left"
                                            title="Abrir rendición"
                                        >
                                            {m.concepto}
                                        </button>
                                    ) : (
                                        <span>{m.concepto}</span>
                                    )}
                                </td>

                                <td className={m.tipo === "Ingreso" ? "text-green-600" : "text-red-600"}>
                                    {m.tipo}
                                </td>
                                <td>S/ {formatMoney(m.monto)}</td>
                                <td>{m.medio}</td>
                                <td>{m.responsable}</td>
                                <td className="flex gap-3">
                                    <button
                                        onClick={() => openEdit(m)}
                                        className="text-blue-600 hover:text-blue-800"
                                        title="Editar"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    <button
                                        onClick={() => remove(m.id)}
                                        className="text-red-600 hover:text-red-800"
                                        title="Eliminar"
                                    >
                                        <Trash2 size={18} />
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
                    title={editingId ? "Editar Movimiento" : "Nuevo Movimiento"}
                    onClose={() => setOpen(false)}
                >
                    <div className="space-y-3">

                        {/* CONCEPTOS SUGERIDOS */}
                        <select
                            className="w-full border p-2 rounded"
                            onChange={(e) =>
                                setForm({ ...form, concepto: e.target.value })
                            }
                        >
                            <option value="">Conceptos sugeridos</option>

                            {/* DEUDAS */}
                            {deudas.map(d => (
                                <option
                                    key={`deuda-${d.id}`}
                                    value={`Pago deuda acreedor: ${d.acreedor}`}
                                >
                                    Pago deuda acreedor: {d.acreedor}
                                </option>
                            ))}

                            {/* GASTOS FIJOS */}
                            {gastosFijos.map(g => (
                                <option
                                    key={`gasto-${g.id}`}
                                    value={`Gasto fijo ${g.descripcion.toLowerCase()}: ${g.nombre}`}
                                >
                                    Gasto fijo {g.descripcion.toLowerCase()}: {g.nombre}
                                </option>
                            ))}
                        </select>

                        <input
                            type="date"
                            className="w-full border p-2 rounded"
                            value={form.fecha}
                            onChange={e => setForm({ ...form, fecha: e.target.value })}
                        />

                        <input
                            placeholder="Concepto"
                            className="w-full border p-2 rounded"
                            value={form.concepto}
                            onChange={e => setForm({ ...form, concepto: e.target.value })}
                        />

                        <select
                            className="w-full border p-2 rounded"
                            value={form.tipo}
                            onChange={e => setForm({ ...form, tipo: e.target.value })}
                        >
                            <option>Ingreso</option>
                            <option>Egreso</option>
                        </select>

                        <input
                            type="number"
                            placeholder="Monto"
                            className="w-full border p-2 rounded"
                            value={form.monto}
                            onChange={e => setForm({ ...form, monto: e.target.value })}
                        />

                        <select
                            className="w-full border p-2 rounded"
                            value={form.medio}
                            onChange={e => setForm({ ...form, medio: e.target.value })}
                        >
                            <option>BCP</option>
                            <option>SCOTIABANK</option>
                            <option>INTERBANK</option>
                            <option>BBVA</option>
                            <option>BANCO DE LA NACION</option>
                            <option>EFECTIVO</option>
                        </select>

                        <input
                            placeholder="Responsable"
                            className="w-full border p-2 rounded"
                            value={form.responsable}
                            onChange={e => setForm({ ...form, responsable: e.target.value })}
                        />

                        <button
                            onClick={submit}
                            className="w-full bg-[var(--color-primary)] text-white py-2 rounded"
                        >
                            Guardar
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}
