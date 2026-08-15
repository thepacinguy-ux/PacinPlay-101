import React from "react";
import { createRoot } from "react-dom/client";
import TorontoGame from "./src/pages/TorontoGame";
import "./src/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("PacingPoly root element was not found.");
createRoot(root).render(<React.StrictMode><TorontoGame /></React.StrictMode>);
