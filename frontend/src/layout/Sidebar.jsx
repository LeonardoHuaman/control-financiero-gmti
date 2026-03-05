import { NavLink } from "react-router-dom";

const links = [
    { to: "/", label: "Dashboard" },
    { to: "/movimientos", label: "Movimientos" },
    { to: "/deudas", label: "Deudas" },
    { to: "/gastos-fijos", label: "Gastos Fijos" },
    { to: "/rendiciones", label: "Rendiciones" },
];

export default function Sidebar() {
    return (
        <aside className="w-64 min-h-screen bg-[var(--color-primary)] text-white flex flex-col">
            <div className="px-6 py-5 text-2xl font-bold border-b border-white/20">
                Control<br />Empresa
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
                {links.map((l) => (
                    <NavLink
                        key={l.to}
                        to={l.to}
                        className={({ isActive }) =>
                            `block px-4 py-3 rounded-lg transition ${isActive
                                ? "bg-white text-[var(--color-primary)] font-semibold shadow"
                                : "hover:bg-[var(--color-primary-dark)]"
                            }`
                        }
                    >
                        {l.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
