"use client";
import { color } from "@/brand/brand";

/** Shown only when a page cannot be made at all, for example while the server is restarting. */
export default function Broken() {
  return (
    <html lang="hi">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: color.tamal, color: "#fff", fontFamily: "Mukta, 'Nirmala UI', system-ui, sans-serif", textAlign: "center" }}>
        <main style={{ padding: 24, maxWidth: 460 }}>
          <h1 style={{ fontSize: 34, margin: 0 }}>यह पन्ना अभी नहीं खुला</h1>
          <p style={{ fontSize: 18 }}>थोड़ी देर में फिर खोलिए। आपकी झोली सुरक्षित है।</p>
          <p lang="en" style={{ fontSize: 18 }}>This page did not open. Try again in a moment. Your bag is safe.</p>
          <button type="button" onClick={() => location.reload()} style={{ font: "inherit", fontSize: 18, fontWeight: 600, padding: "12px 28px", border: 0, borderRadius: 999, background: color.gaur, color: color.tamal, cursor: "pointer" }}>फिर खोलें / Try again</button>
        </main>
      </body>
    </html>
  );
}
