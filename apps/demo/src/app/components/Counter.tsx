"use client";

import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div
      data-flowlens-component="Counter"
      data-flowlens-file="src/app/components/Counter.tsx"
      className="counter-container"
    >
      <h3 className="counter-title">Interactive Counter</h3>
      <div className="counter-display">
        <button
          id="decrement-btn"
          className="counter-btn"
          onClick={() => setCount((c) => c - 1)}
          aria-label="Decrement"
        >
          −
        </button>
        <span className="counter-value">{count}</span>
        <button
          id="increment-btn"
          className="counter-btn"
          onClick={() => setCount((c) => c + 1)}
          aria-label="Increment"
        >
          +
        </button>
      </div>
    </div>
  );
}
