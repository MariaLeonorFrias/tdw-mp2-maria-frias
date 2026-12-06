
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";

// Design System
import "./styles/tokens.css";
import "./styles/themes.css";
import "./styles/typography.css";
import "./styles/global.css";

// Application
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

// TanStack Query
import { queryClient } from "./lib/queryClient";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
    <React.StrictMode>
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    </React.StrictMode>
);

reportWebVitals();
