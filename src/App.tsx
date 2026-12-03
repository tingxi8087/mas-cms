import { Suspense } from "react";
import { App as PaperInkApp, ConfigProvider, Spin } from "paper-ink";
import { RouterProvider } from "react-router-dom";
import { router } from "@/router";

export default function App() {
  return (
    <ConfigProvider>
      <PaperInkApp component={false}>
        <Suspense fallback={<div className="app-loading"><Spin size="large" /></div>}>
          <RouterProvider router={router} />
        </Suspense>
      </PaperInkApp>
    </ConfigProvider>
  );
}
