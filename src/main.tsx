import "@ant-design/v5-patch-for-react-19";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "antd/dist/reset.css";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";

// 抑制 Monaco 加载器在卸载/切换时的取消异常噪音
window.addEventListener("unhandledrejection", (event) => {
  const r: unknown = event.reason;
  const msg: string = (() => {
    if (typeof r === "object" && r) {
      const obj = r as Record<string, unknown>;
      const m = obj.msg ?? obj.message;
      return typeof m === "string" ? m : "";
    }
    return "";
  })();
  const type: string | undefined = (() => {
    if (typeof r === "object" && r) {
      const v = (r as Record<string, unknown>).type;
      return typeof v === "string" ? v : undefined;
    }
    return undefined;
  })();
  const name: string | undefined = (() => {
    if (typeof r === "object" && r) {
      const v = (r as Record<string, unknown>).name;
      return typeof v === "string" ? v : undefined;
    }
    return undefined;
  })();
  if (type === "cancelation" || /cancel/i.test(msg) || name === "Canceled") {
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
