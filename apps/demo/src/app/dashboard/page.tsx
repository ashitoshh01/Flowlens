import Sidebar from "../components/Sidebar";
import Counter from "../components/Counter";
import StatsCard from "../components/StatsCard";

export default function DashboardPage() {
  return (
    <div
      data-flowlens-component="DashboardPage"
      data-flowlens-file="src/app/dashboard/page.tsx"
      className="dashboard-layout"
    >
      <Sidebar />
      <div className="dashboard-content">
        <div
          data-flowlens-component="DashboardHeader"
          data-flowlens-file="src/app/dashboard/page.tsx"
          className="dashboard-header"
        >
          <h1>Dashboard</h1>
          <p>Welcome back! Here&apos;s what&apos;s happening today.</p>
        </div>

        <div className="stats-grid">
          <StatsCard
            icon="👥"
            value="2,847"
            label="Total Users"
            accent="purple"
          />
          <StatsCard
            icon="📈"
            value="1,234"
            label="Active Sessions"
            accent="blue"
          />
          <StatsCard
            icon="💰"
            value="$48.2k"
            label="Revenue"
            accent="green"
          />
        </div>

        <Counter />
      </div>
    </div>
  );
}
