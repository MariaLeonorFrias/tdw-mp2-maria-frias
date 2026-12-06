
import { useState } from "react";
import { Outlet } from "react-router-dom";
import CMSNavbar from "./CMSNavbar";
import styles from "../cms_css/CMSLayout.module.css";

function CMSLayout({ onLogout, user }) {
    const [sidebarPinned, setSidebarPinned] = useState(false);
    const [sidebarHovered, setSidebarHovered] = useState(false);
    const [manualClosed, setManualClosed] = useState(false);

    const sidebarOpen =
        sidebarPinned || (sidebarHovered && !manualClosed);

    const handleMouseEnter = () => {
        setSidebarHovered(true);
    };

    const handleMouseLeave = () => {
        setSidebarHovered(false);
        setManualClosed(false);
    };

    const toggleSidebar = () => {
        if (sidebarOpen) {
            setSidebarPinned(false);
            setManualClosed(true);
        } else {
            setSidebarPinned(true);
            setManualClosed(false);
        }
    };

    return (
        <div className={`${styles.layout} theme-private`}>
            <CMSNavbar
                user={user}
                onLogout={onLogout}
                isOpen={sidebarOpen}
                onToggle={toggleSidebar}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            />

            <main className={styles.main}>
                <div className={styles.content}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default CMSLayout;
