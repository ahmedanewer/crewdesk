import React from "react";
import { AppShell } from "./shell/app-shell";
import { AppProvider } from "./store/app-store";

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
