"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("DXM PWA service worker registered:", registration.scope);
        })
        .catch((error) => {
          console.error("DXM PWA service worker registration failed:", error);
        });
    }
  }, []);

  return null;
}
