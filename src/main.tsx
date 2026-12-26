import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./store";
import App from "./App";

// Import Tailwind CSS and base styles
import "./index.scss";

// Import critical CSS that's needed immediately
import "react-toastify/dist/ReactToastify.css";
// Note: react-image-crop CSS will be loaded lazily when needed

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
