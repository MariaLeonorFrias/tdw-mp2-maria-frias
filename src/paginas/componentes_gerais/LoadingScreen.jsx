import React from "react";
import "./LoadingScreen.css";

const LOGO_URL =
  "https://wfkedfryymmrqskgxxbf.supabase.co/storage/v1/object/public/assets/logotipo.png";

function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-label="A carregar Career Hub">
      <div className="loading-logo-wrapper">
        <img src={LOGO_URL} alt="Career Hub" className="loading-logo" />
      </div>
    </div>
  );
}

export default LoadingScreen;
