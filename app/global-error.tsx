"use client";

// Last-resort error page (the root layout itself failed), so it brings its own <html> and plain styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f6f8f7", color: "#1b2626" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "64px 16px", lineHeight: 1.9 }}>
          <p style={{ color: "#0f5c5a", fontWeight: 700, fontSize: 20 }}>رویان</p>
          <h1 style={{ fontSize: 24 }}>الان نتوانستیم صفحه را آماده کنیم</h1>
          <p>چند لحظه بعد دوباره تلاش کنید.</p>
          <button
            onClick={() => reset()}
            style={{ marginTop: 16, minHeight: 48, padding: "0 24px", borderRadius: 999, border: 0, background: "#0f5c5a", color: "#fff", fontSize: 16, fontWeight: 700 }}
          >
            دوباره تلاش کنید
          </button>
        </main>
      </body>
    </html>
  );
}
