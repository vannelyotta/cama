"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { GraduationCap, Building2, Layers, Users, LogOut, LayoutDashboard, Shield } from "lucide-react";

const navItems = [
    {href: "/dashboard/superadmin", label: "Tableau de bord", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "ADMIN"]},
    { href: "/dashboard/super-admin/ecoles", label: "Écoles", icon: Building2, roles: ["SUPER_ADMIN"]},
    { href: "/dashboard/super-admin/cycles", label: "Cycles", icon: Layers, roles: ["SUPER_ADMIN"]},
    { href: "/dashboard/super-admin/admins", label: "Admins", icon: Shield, roles: ["SUPER_ADMIN"]},
    { href: "/dashboard/admin/filieres", label: "Filières", icon: Layers, roles: ["ADMIN"]},
    { href: "/dashboard/admin/ues", label: "UE", icon: Layers, roles: ["ADMIN"]},
    { href: "/dashboard/admin/etudiants", label: "Étudiants", icon: Users, roles: ["ADMIN"]},
];  

export function Sidebar() {
    const pathname = usePathname();

    const userRole = "SUPER_ADMIN";

    const filteredNav = navItems.filter((item) => item.roles.includes(userRole));

    return (
        <aside className="w-64 bg-[#003459] border-r border-[#007ea7] flex flex-col">
            <div className="p-6 border-b border-[#007ea7]">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-[#00a8e8] flex items-center justify-center">
                        <GraduationCap size={18} className="text-white" />
                    </div>
                    <span className="text-white font-bold text-xl">CAMA</span>
                </div>
                <p className="text-[#a0b4bf] text-xs mt-2"> Plateforme Académique</p>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {filteredNav.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <link 
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${
                            isActive
                                ? "bg-[#00a8e8] text-white"
                                : "text-[#a0b4bf] hover:bg-[#007ea7] hover:text-white"
                        }`}
                        >
                            <item.icon size={18} />
                            {item.label}

                        </link>

                    );
                })}
            </nav>

            <div className="p-4 border-t border-[#007ea7]">
                <button
                    onClick={() => signOut({ callbackUrl: "/login"})}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-[#a0b4bf] hover:bg-[#007ea7] hover:text-white w-full transition-all"
                >
                    <LogOut size={18} />
                    Déconnexion
                </button>
            </div>
        </aside>
    );
}