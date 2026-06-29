"use client";

import { useState } from "react";

interface StatsCardProps {
  icon: string;
  value: string;
  label: string;
  accent?: "purple" | "blue" | "green";
}

export default function StatsCard({ icon, value, label, accent = "purple" }: StatsCardProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div
        data-flowlens-component="StatsCard"
        data-flowlens-file="src/app/components/StatsCard.tsx"
        className={`stats-card ${accent}`}
        onClick={() => setShowModal(true)}
        id={`stats-card-${label.toLowerCase().replace(/\s+/g, "-")}`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setShowModal(true)}
      >
        <div className="stats-card-icon">{icon}</div>
        <div className="stats-card-value">{value}</div>
        <div className="stats-card-label">{label}</div>
      </div>

      {showModal && (
        <div
          data-flowlens-component="StatsModal"
          data-flowlens-file="src/app/components/StatsCard.tsx"
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>
              {icon} {label}
            </h2>
            <p>
              Current value: <strong>{value}</strong>
              <br />
              This is a detailed view of the {label.toLowerCase()} metric.
              In a real app, this would show charts and trends.
            </p>
            <button
              id={`close-modal-${label.toLowerCase().replace(/\s+/g, "-")}`}
              className="btn btn-secondary btn-sm"
              onClick={() => setShowModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
