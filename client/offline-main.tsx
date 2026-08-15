import React from "react";
import { createRoot } from "react-dom/client";
import OfflineGame from "./src/pages/OfflineGame";
import "./src/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("PacingChess offline root element is missing");

createRoot(root).render(
  <React.StrictMode>
    <OfflineGame />
  </React.StrictMode>,
);
