import React, { useEffect, useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

function Dashboard() {
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [analytics, setAnalytics] = useState({
    ordersPerDay: [],
    revenuePerMonth: [],
  });

  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [error, setError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const monthlyTarget = 70000;

  useEffect(() => {
    fetchDashboard();
    fetchAnalytics();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to load dashboard");
        return;
      }

      setStats(data.stats || {});
      setRecentOrders(data.recentOrders || []);
      setTopProducts(data.topProducts || []);
    } catch {
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/dashboard/analytics", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setAnalyticsError(data.message || "Failed to load analytics");
        return;
      }

      setAnalytics({
        ordersPerDay: data.ordersPerDay || [],
        revenuePerMonth: data.revenuePerMonth || [],
      });
    } catch {
      setAnalyticsError("Analytics error");
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const formatShortDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  };

  const formatMonthLabel = (value) => {
    if (!value) return "-";

    const parts = String(value).split("-");
    if (parts.length === 2) {
      const year = Number(parts[0]);
      const month = Number(parts[1]) - 1;
      const date = new Date(year, month, 1);

      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
      }
    }

    return value;
  };

  const sharedChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        labels: {
          color: "#ffffff",
          font: { size: 14, weight: "600" },
          boxWidth: 18,
          boxHeight: 10,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#cbd5e1",
          font: { size: 12 },
        },
        grid: {
          color: "rgba(255,255,255,0.08)",
        },
      },
    },
  };

  const ordersChartData = useMemo(() => {
    return {
      labels: analytics.ordersPerDay.map((i) => formatShortDate(i.date)),
      datasets: [
        {
          label: "Orders",
          data: analytics.ordersPerDay.map((i) =>
            Math.round(Number(i.totalOrders || 0))
          ),
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56,189,248,0.18)",
          pointBackgroundColor: "#38bdf8",
          pointBorderColor: "#ffffff",
          pointRadius: 5,
          pointHoverRadius: 7,
          borderWidth: 3,
          tension: 0.35,
          fill: true,
        },
      ],
    };
  }, [analytics.ordersPerDay]);

  const ordersChartOptions = useMemo(() => {
    return {
      ...sharedChartOptions,
      plugins: {
        ...sharedChartOptions.plugins,
        tooltip: {
          callbacks: {
            label: function (context) {
              return `Orders: ${Math.round(Number(context.raw || 0))}`;
            },
          },
        },
      },
      scales: {
        ...sharedChartOptions.scales,
        y: {
          beginAtZero: true,
          ticks: {
            color: "#cbd5e1",
            stepSize: 1,
            precision: 0,
            callback: function (value) {
              return Number(value);
            },
          },
          grid: {
            color: "rgba(255,255,255,0.08)",
          },
        },
      },
    };
  }, [sharedChartOptions]);

  const revenueChartData = useMemo(() => {
    const labels = analytics.revenuePerMonth.map((i) => formatMonthLabel(i.month));
    const actualRevenue = analytics.revenuePerMonth.map((i) =>
      Number(i.revenue || 0)
    );
    const targetRevenue = labels.map(() => monthlyTarget);

    return {
      labels,
      datasets: [
        {
          label: "Actual Revenue",
          data: actualRevenue,
          borderColor: "#22c55e",
          backgroundColor: "rgba(34,197,94,0.18)",
          pointBackgroundColor: "#22c55e",
          pointBorderColor: "#ffffff",
          pointRadius: 5,
          pointHoverRadius: 7,
          borderWidth: 3,
          tension: 0.35,
          fill: true,
        },
        {
          label: "Target Revenue",
          data: targetRevenue,
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245,158,11,0.08)",
          pointBackgroundColor: "#f59e0b",
          pointBorderColor: "#ffffff",
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 2,
          tension: 0.25,
          borderDash: [8, 6],
          fill: false,
        },
      ],
    };
  }, [analytics.revenuePerMonth]);

  const revenueChartOptions = useMemo(() => {
    return {
      ...sharedChartOptions,
      plugins: {
        ...sharedChartOptions.plugins,
        tooltip: {
          callbacks: {
            label: function (context) {
              return `${context.dataset.label}: $${Number(
                context.raw || 0
              ).toLocaleString()}`;
            },
          },
        },
      },
      scales: {
        ...sharedChartOptions.scales,
        y: {
          beginAtZero: true,
          ticks: {
            color: "#cbd5e1",
            callback: function (value) {
              return `$${Number(value).toLocaleString()}`;
            },
          },
          grid: {
            color: "rgba(255,255,255,0.08)",
          },
        },
      },
    };
  }, [sharedChartOptions]);

  const currentMonthRevenue =
    analytics.revenuePerMonth.length > 0
      ? Number(
          analytics.revenuePerMonth[analytics.revenuePerMonth.length - 1]
            .revenue || 0
        )
      : 0;

  const targetProgress =
    monthlyTarget > 0
      ? Math.min((currentMonthRevenue / monthlyTarget) * 100, 100)
      : 0;

  let performanceMessage = "";
  let performanceColor = "";

  if (targetProgress >= 100) {
    performanceMessage = "Excellent — target exceeded 🚀";
    performanceColor = "#22c55e";
  } else if (targetProgress >= 70) {
    performanceMessage = "On track 👍";
    performanceColor = "#38bdf8";
  } else if (targetProgress >= 40) {
    performanceMessage = "Needs attention ⚠️";
    performanceColor = "#f59e0b";
  } else {
    performanceMessage = "Behind target ❌";
    performanceColor = "#ef4444";
  }

  if (loading) {
    return (
      <div className="container py-5 dark-page text-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="container py-5 dark-page dashboard-page">
      <h2 className="fw-bold mb-4">Admin Dashboard</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {analyticsError && (
        <div className="alert alert-warning">{analyticsError}</div>
      )}

      <div className="row g-4 mb-4">
        {[
          { label: "Users", value: stats.totalUsers || 0 },
          { label: "Products", value: stats.totalProducts || 0 },
          { label: "Orders", value: stats.totalOrders || 0 },
          {
            label: "Revenue",
            value: `$${Number(stats.totalRevenue || 0).toLocaleString()}`,
          },
        ].map((item, i) => (
          <div key={i} className="col-md-3">
            <div className="card dark-card admin-hover-card dashboard-glow-card p-4 h-100">
              <p className="dark-muted small mb-2">{item.label}</p>
              <h3 className="fw-bold mb-0">{item.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card dark-card admin-hover-card dashboard-glow-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 fw-bold">Orders</h5>
              <span className="badge bg-info text-dark">Daily Trend</span>
            </div>

            {analyticsLoading ? (
              <div className="text-center py-5">Loading chart...</div>
            ) : (
              <div style={{ height: 320 }}>
                <Line data={ordersChartData} options={ordersChartOptions} />
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card dark-card admin-hover-card dashboard-glow-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 fw-bold">Revenue vs Target</h5>
              <span className="dark-muted small">
                Target: ${monthlyTarget.toLocaleString()} / month
              </span>
            </div>

            {analyticsLoading ? (
              <div className="text-center py-5">Loading chart...</div>
            ) : (
              <>
                <div style={{ height: 320 }}>
                  <Line data={revenueChartData} options={revenueChartOptions} />
                </div>

                <div className="mt-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="dark-muted small">Performance</span>
                    <span className="fw-semibold">
                      {targetProgress.toFixed(1)}%
                    </span>
                  </div>

                  <div
                    style={{
                      height: "10px",
                      background: "rgba(255,255,255,0.08)",
                      borderRadius: "999px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${targetProgress}%`,
                        height: "100%",
                        background: performanceColor,
                        borderRadius: "999px",
                        transition: "width 0.35s ease",
                      }}
                    ></div>
                  </div>

                  <div className="d-flex justify-content-between mt-2">
                    <small className="dark-muted">
                      ${currentMonthRevenue.toLocaleString()}
                    </small>
                    <small className="dark-muted">
                      ${monthlyTarget.toLocaleString()}
                    </small>
                  </div>

                  <div
                    className="mt-2 fw-semibold"
                    style={{ color: performanceColor }}
                  >
                    {performanceMessage}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card dark-card admin-hover-card dashboard-glow-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 fw-bold">Recent Orders</h5>
              <span className="badge bg-primary">Latest</span>
            </div>

            <div className="table-responsive">
              <table className="table dark-table admin-table-row-hover mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.length > 0 ? (
                    recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td>ORD-{o.id}</td>
                        <td>{o.full_name}</td>
                        <td>${Number(o.total_amount || 0).toFixed(2)}</td>
                        <td>
                          <span
                            className={`badge ${
                              o.status === "Delivered"
                                ? "bg-success"
                                : o.status === "Cancelled"
                                ? "bg-danger"
                                : o.status === "Out for Delivery"
                                ? "bg-primary"
                                : o.status === "Shipped"
                                ? "bg-info text-dark"
                                : "bg-warning text-dark"
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center dark-muted py-4">
                        No recent orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card dark-card admin-hover-card dashboard-glow-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="mb-0 fw-bold">Top Products</h5>
              <span className="badge bg-primary">Best Sellers</span>
            </div>

            {topProducts.length > 0 ? (
              topProducts.map((p, i) => {
                const maxSold = Number(topProducts[0]?.totalSold || 1);
                const soldCount = Number(p.totalSold || 0);
                const progressWidth = maxSold > 0 ? (soldCount / maxSold) * 100 : 0;

                return (
                  <div
                    key={p.id}
                    className="mb-4 p-3 rounded-4 dashboard-product-card"
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center fw-bold text-white"
                          style={{
                            width: "42px",
                            height: "42px",
                            borderRadius: "50%",
                            background:
                              i === 0
                                ? "linear-gradient(135deg, #f59e0b, #fbbf24)"
                                : i === 1
                                ? "linear-gradient(135deg, #38bdf8, #7dd3fc)"
                                : i === 2
                                ? "linear-gradient(135deg, #fb923c, #f97316)"
                                : "linear-gradient(135deg, #2563eb, #3b82f6)",
                            fontSize: "1rem",
                            boxShadow: "0 8px 20px rgba(0,0,0,0.18)",
                          }}
                        >
                          #{i + 1}
                        </div>

                        <div>
                          <div className="fw-semibold fs-5">{p.name}</div>
                          <div className="dark-muted small">Product ID: {p.id}</div>
                        </div>
                      </div>

                      <div className="text-end">
                        <div className="fw-bold fs-3 text-white">{soldCount}</div>
                        <div className="dark-muted small">Units Sold</div>
                      </div>
                    </div>

                    <div
                      style={{
                        height: "10px",
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: "999px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${progressWidth}%`,
                          height: "100%",
                          background: "linear-gradient(90deg, #22c55e, #22d3ee)",
                          borderRadius: "999px",
                          transition: "width 0.35s ease",
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="dark-muted">No top products available yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;