"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div
      data-flowlens-component="HomePage"
      data-flowlens-file="src/app/page.tsx"
      className="home-container"
    >
      <h1 className="home-title">Welcome to FlowLens</h1>
      <p className="home-subtitle">
        A live UI interaction monitor for Next.js developers. Click around this
        demo app and watch your terminal light up with real-time events.
      </p>
      <div className="home-buttons">
        <button
          id="go-to-login"
          className="btn btn-primary"
          onClick={() => router.push("/login")}
        >
          🔐 Go to Login
        </button>
        <button
          id="go-to-dashboard"
          className="btn btn-secondary"
          onClick={() => router.push("/dashboard")}
        >
          📊 Go to Dashboard
        </button>
      </div>
    </div>
  );
}
