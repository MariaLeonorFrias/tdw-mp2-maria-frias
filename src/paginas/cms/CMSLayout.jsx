import { useState, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import CMSNavbar from "./CMSNavbar";
import styles from "../cms_css/CMSLayout.module.css";

function CMSLayout({ onLogout, user }) {
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [manualClosed, setManualClosed] = useState(false);

  const location = useLocation();
  const mainRef = useRef(null);

  const isSobreProjeto = location.pathname === "/cms/sobre-projeto";

  const sidebarOpen = sidebarPinned || (sidebarHovered && !manualClosed);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }
  }, [location.pathname]);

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

      <main ref={mainRef} className={styles.main}>
        <div className={`${styles.content} ${isSobreProjeto ? styles.fullPageContent : ""}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default CMSLayout;
