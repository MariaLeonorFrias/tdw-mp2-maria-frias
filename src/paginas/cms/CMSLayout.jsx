
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import CMSNavbar from "./CMSNavbar";

function CMSLayout({ onLogout, user }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const toggleSidebar = () => {
        setSidebarOpen((current) => !current);
    };

    return (
        <div className="h-screen overflow-hidden bg-white text-black flex">

            <CMSNavbar
                user={user}
                onLogout={onLogout}
                isOpen={sidebarOpen}
                onToggle={toggleSidebar}
            />

            <main className="flex-1 min-w-0 min-h-0 h-full overflow-y-auto">
                <div className="max-w-7xl mx-auto px-6 py-10 md:px-12 md:py-14">
                    <Outlet />
                </div>
            </main>

        </div>
    );
}

export default CMSLayout;
