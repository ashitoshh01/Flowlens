"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Simulate login — navigate to dashboard
    router.push("/dashboard");
  };

  return (
    <div
      data-flowlens-component="LoginForm"
      data-flowlens-file="src/app/components/LoginForm.tsx"
      className="login-card"
    >
      <h1>Sign In</h1>
      <p>Enter your credentials to access your account</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="form-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          id="login-btn"
          type="submit"
          className="btn btn-primary btn-login"
        >
          🔐 Sign In
        </button>
      </form>
    </div>
  );
}
