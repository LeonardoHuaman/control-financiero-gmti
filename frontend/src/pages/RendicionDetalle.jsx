import { useEffect, useState, Fragment } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import { formatMoney } from "../utils/format";
import { Plus, Minus, Trash2, Pencil, Save } from "lucide-react";

export default function RendicionDetalle() {
    const { id } = useParams();

    const [data, setData] = useState(null);
    const [titulo, setTitulo] = useState("");
    const [expanded, setExpanded] = useState({});
    const [editing, setEditing] = useState({});
    const [editCache, setEditCache] = useState({});

    const [nuevoIngreso, setNuevoIngreso] = useState({
        descripcion: "",
        monto: "",
        medio: "",
        responsable: "",
    });

    const [nuevoEgreso, setNuevoEgreso] = useState({
        descripcion: "",
        monto: "",
    });

    /* ======================
       LOAD
    ====================== */
    const load = () => {
        api.get(`/rendiciones/${id}`).then((r) => {
            setData(r.data);
            setTitulo(r.data.titulo);
        });
    };

    useEffect(load, [id]);

    /* ======================
       TITULO
    ====================== */
    const saveTitulo = () => {
        api.put(`/rendiciones/${id}`, { titulo });
    };

    /* ======================
       EDICIÓN FILA
    ====================== */
    const startEdit = (f) => {
        setEditing((e) => ({ ...e, [f.id]: true }));
        setEditCache((ec) => ({
            ...ec,
            [f.id]: {
                descripcion: f.descripcion ?? "",
                monto: f.monto ?? 0,
                medio: f.medio ?? "",
                responsable: f.responsable ?? "",
            },
        }));
    };

    const saveEdit = (idFila) => {
        api.put(`/rendiciones/detalle/${idFila}`, editCache[idFila]).then(() => {
            setEditing((e) => ({ ...e, [idFila]: false }));
            load();
        });
    };

    const eliminarFila = (idFila) => {
        if (!confirm("¿Eliminar fila?")) return;
        api.delete(`/rendiciones/detalle/${idFila}`).then(load);
    };

    /* ======================
       AGREGAR
    ====================== */
    const agregar = (tipo) => {
        const payload = tipo === "Ingreso" ? nuevoIngreso : nuevoEgreso;
        if (!payload.descripcion || !payload.monto) return;

        api
            .post(`/rendiciones/${id}/detalle`, {
                tipo,
                descripcion: payload.descripcion,
                monto: Number(payload.monto),
                medio: payload.medio || "",
                responsable: payload.responsable || "",
            })
            .then(() => {
                load();
                tipo === "Ingreso"
                    ? setNuevoIngreso({ descripcion: "", monto: "", medio: "", responsable: "" })
                    : setNuevoEgreso({ descripcion: "", monto: "" });
            });
    };

    /* ======================
       PUBLICAR / ACTUALIZAR
    ====================== */
    const publicar = () => {
        const action = data.publicada ? "actualizar" : "publicar";
        if (!confirm(`¿Deseas ${action} esta rendición?`)) return;

        api.post(`/rendiciones/${id}/${action}`).then(() => {
            alert("Movimientos sincronizados");
            load();
        });
    };

    if (!data) return <p className="text-gray-500">Cargando…</p>;

    const detalles = data.detalles || [];
    const ingresos = detalles.filter((d) => d.tipo === "Ingreso");
    const egresos = detalles.filter((d) => d.tipo === "Egreso");

    const totalIngresos = ingresos.reduce((s, i) => s + (Number(i.monto) || 0), 0);
    const totalEgresos = egresos.reduce((s, e) => s + (Number(e.monto) || 0), 0);
    const saldo = totalIngresos - totalEgresos;

    /* ======================
       TABLA (ANCHO + ALINEACIÓN)
       IMPORTANTE: mismas columnas para Ingresos y Egresos
    ====================== */
    const renderTabla = (tipo, filas) => (
        <table className="w-full text-sm table-fixed">
            <tbody>
                {filas.map((f) => {
                    const cache = editCache[f.id] || {
                        descripcion: f.descripcion ?? "",
                        monto: f.monto ?? 0,
                        medio: f.medio ?? "",
                        responsable: f.responsable ?? "",
                    };
                    const isEditing = !!editing[f.id];

                    return (
                        <Fragment key={f.id}>
                            <tr className="border-b">
                                {/* COLUMNA 1: toggle (o fantasma para egresos) */}
                                <td className="w-8 align-top">
                                    {tipo === "Ingreso" ? (
                                        <button
                                            className="p-1 rounded hover:bg-gray-100"
                                            onClick={() => setExpanded((e) => ({ ...e, [f.id]: !e[f.id] }))}
                                            title={expanded[f.id] ? "Contraer" : "Expandir"}
                                        >
                                            {expanded[f.id] ? <Minus size={16} /> : <Plus size={16} />}
                                        </button>
                                    ) : null}
                                </td>

                                {/* COLUMNA 2: descripción (full) */}
                                <td className="w-full text-left">
                                    <input
                                        className="w-full outline-none text-left"
                                        disabled={!isEditing}
                                        value={cache.descripcion}
                                        onChange={(e) =>
                                            setEditCache((ec) => ({
                                                ...ec,
                                                [f.id]: { ...cache, descripcion: e.target.value },
                                            }))
                                        }
                                    />
                                </td>

                                {/* COLUMNA 3: monto */}
                                <td className="w-32 text-right">
                                    <input
                                        type="number"
                                        className="w-full outline-none text-right"
                                        disabled={!isEditing}
                                        value={cache.monto}
                                        onChange={(e) =>
                                            setEditCache((ec) => ({
                                                ...ec,
                                                [f.id]: { ...cache, monto: Number(e.target.value) },
                                            }))
                                        }
                                    />
                                </td>

                                {/* COLUMNA 4: acciones */}
                                <td className="w-24 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {!isEditing ? (
                                            <button
                                                onClick={() => startEdit(f)}
                                                className="p-1.5 rounded hover:bg-blue-50 text-blue-600"
                                                title="Editar"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => saveEdit(f.id)}
                                                className="p-1.5 rounded hover:bg-green-50 text-green-600"
                                                title="Guardar"
                                            >
                                                <Save size={16} />
                                            </button>
                                        )}

                                        <button
                                            onClick={() => eliminarFila(f.id)}
                                            className="p-1.5 rounded hover:bg-red-50 text-red-600"
                                            title="Eliminar"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>

                            {/* DESPLEGABLE SOLO PARA INGRESOS */}
                            {tipo === "Ingreso" && expanded[f.id] && (
                                <tr className="bg-gray-50 border-b">
                                    {/* col 1 */}
                                    <td className="w-8"></td>

                                    {/* col 2-3 */}
                                    <td colSpan={2}>
                                        <div className="grid grid-cols-2 gap-3 py-2">
                                            <input
                                                placeholder="Medio"
                                                className="border p-2 rounded w-full"
                                                disabled={!isEditing}
                                                value={cache.medio ?? ""}
                                                onChange={(e) =>
                                                    setEditCache((ec) => ({
                                                        ...ec,
                                                        [f.id]: { ...cache, medio: e.target.value },
                                                    }))
                                                }
                                            />
                                            <input
                                                placeholder="Responsable"
                                                className="border p-2 rounded w-full"
                                                disabled={!isEditing}
                                                value={cache.responsable ?? ""}
                                                onChange={(e) =>
                                                    setEditCache((ec) => ({
                                                        ...ec,
                                                        [f.id]: { ...cache, responsable: e.target.value },
                                                    }))
                                                }
                                            />
                                        </div>
                                    </td>

                                    {/* col 4 */}
                                    <td className="w-24"></td>
                                </tr>
                            )}
                        </Fragment>
                    );
                })}

                {/* NUEVA FILA (MISMAS 4 COLUMNAS SIEMPRE) */}
                <tr className="bg-gray-50">
                    {/* col 1 (fantasma para egresos / real para ingresos pero vacío) */}
                    <td className="w-8"></td>

                    {/* col 2 */}
                    <td className="w-full text-left">
                        <input
                            placeholder="Descripción"
                            className="w-full outline-none text-left"
                            value={tipo === "Ingreso" ? nuevoIngreso.descripcion : nuevoEgreso.descripcion}
                            onChange={(e) =>
                                tipo === "Ingreso"
                                    ? setNuevoIngreso({ ...nuevoIngreso, descripcion: e.target.value })
                                    : setNuevoEgreso({ ...nuevoEgreso, descripcion: e.target.value })
                            }
                        />
                    </td>

                    {/* col 3 */}
                    <td className="w-32 text-right">
                        <input
                            type="number"
                            placeholder="0.00"
                            className="w-full outline-none text-right"
                            value={tipo === "Ingreso" ? nuevoIngreso.monto : nuevoEgreso.monto}
                            onChange={(e) =>
                                tipo === "Ingreso"
                                    ? setNuevoIngreso({ ...nuevoIngreso, monto: e.target.value })
                                    : setNuevoEgreso({ ...nuevoEgreso, monto: e.target.value })
                            }
                        />
                    </td>

                    {/* col 4 */}
                    <td className="w-24 text-right">
                        <button
                            onClick={() => agregar(tipo)}
                            className="p-1.5 rounded hover:bg-gray-100 text-[var(--color-primary)]"
                            title="Agregar"
                        >
                            <Plus size={18} />
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
    );

    return (
        <div className="space-y-6">
            <input
                className="text-xl font-semibold w-full outline-none border-b pb-1"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                onBlur={saveTitulo}
            />

            <button
                onClick={publicar}
                className="bg-[var(--color-primary)] text-white px-4 py-2 rounded"
            >
                {data.publicada ? "Actualizar Movimientos" : "Publicar en Movimientos"}
            </button>

            <div className="bg-white p-5 rounded-xl shadow">
                <h3 className="font-semibold mb-2">Ingresos</h3>
                {renderTabla("Ingreso", ingresos)}
            </div>

            <div className="bg-white p-5 rounded-xl shadow">
                <h3 className="font-semibold mb-2">Egresos</h3>
                {renderTabla("Egreso", egresos)}
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl shadow text-right">
                    <p className="text-sm text-gray-500">Total Ingresos</p>
                    <p className="text-xl font-bold text-green-600">S/ {formatMoney(totalIngresos)}</p>
                </div>

                <div className="bg-white p-5 rounded-xl shadow text-right">
                    <p className="text-sm text-gray-500">Total Egresos</p>
                    <p className="text-xl font-bold text-red-600">S/ {formatMoney(totalEgresos)}</p>
                </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow text-right">
                <p className="text-sm text-gray-500">Saldo</p>
                <p className="text-2xl font-bold">S/ {formatMoney(saldo)}</p>
            </div>
        </div>
    );
}
