import { useState, useEffect } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import { getSalesReport } from "../../services/shop";
import { formatMoney } from "../../utils/format";

// Same shape the backend returns for GET /api/reports/sales
const EMPTY_REPORT = {
  totalRevenue: 0,
  totalQuantity: 0,
  orderCount: 0,
  byProduct: [],
  details: []
};

// "YYYY-MM-DD" of a date, as a day in the Philippines
const toYMD = (date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(date);

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-PH", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
}

/**
 * SalesReport
 * Shows the sales report. The backend (GET /api/reports/sales) decides which orders
 * count, filters by date and adds everything up; this page sends the date range,
 * displays what comes back, and groups the order details by week, month or year.
 */
function SalesReport({ onNavigate }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [period, setPeriod] = useState("weekly"); // "weekly" | "monthly" | "annual"

  const [report, setReport] = useState(EMPTY_REPORT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Ask the backend again whenever the date range changes
  useEffect(() => {
    if (startDate && endDate && startDate > endDate) {
      setError("The start date must be on or before the end date.");
      setLoading(false);
      return;
    }

    let ignore = false; // drops a slow response that arrives after a newer request
    setLoading(true);
    setError("");

    getSalesReport(startDate, endDate)
      .then((data) => {
        if (!ignore) setReport(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [startDate, endDate]);

  // Quick date ranges, in Philippine days
  function quickRange(kind) {
    const now = new Date();
    const today = toYMD(now);
    const [y, m] = today.split("-");
    const start =
      kind === "week" ? toYMD(new Date(now - 6 * 86400000))
      : kind === "month" ? `${y}-${m}-01`
      : `${y}-01-01`;
    setStartDate(start);
    setEndDate(today);
  }

  // Which week, month or year an order belongs to
  // key sorts newest-first as text; label is what the table shows.
  function periodOf(dateValue) {
    const [y, m, d] = toYMD(new Date(dateValue)).split("-").map(Number);
    const show = (date, options) =>
      date.toLocaleDateString("en-PH", { timeZone: "UTC", ...options });

    if (period === "annual") {
      return { key: `${y}`, label: `${y}` };
    }

    if (period === "monthly") {
      return {
        key: `${y}-${String(m).padStart(2, "0")}`,
        label: show(new Date(Date.UTC(y, m - 1, 1)), { month: "long", year: "numeric" })
      };
    }

    // Weekly: Monday to Sunday
    const day = new Date(Date.UTC(y, m - 1, d));
    const monday = new Date(day - ((day.getUTCDay() + 6) % 7) * 86400000);
    const sunday = new Date(monday.getTime() + 6 * 86400000);
    const short = { month: "short", day: "numeric", year: "numeric" };
    return {
      key: monday.toISOString().slice(0, 10),
      label: `${show(monday, short)} – ${show(sunday, short)}`
    };
  }

  // Build one summary row per period from the backend's order details
  const periodMap = {};

  report.details.forEach((order) => {
    const { key, label } = periodOf(order.dateOrdered);
    const name = order.productName ?? "Product unavailable";

    if (!periodMap[key]) {
      periodMap[key] = { key, label, transactions: 0, revenue: 0, byProduct: {} };
    }

    const row = periodMap[key];
    row.transactions += 1;
    row.revenue += order.total;
    row.byProduct[name] = (row.byProduct[name] || 0) + order.total;
  });

  const periodSales = Object.values(periodMap)
    .sort((a, b) => b.key.localeCompare(a.key)) // newest first
    .map((row) => ({
      ...row,
      topProduct: Object.entries(row.byProduct).sort((a, b) => b[1] - a[1])[0][0]
    }));

  const periodName = { weekly: "Week", monthly: "Month", annual: "Year" }[period];

  return (
    <MerchantLayout
      activePage="sales-report"
      onNavigate={onNavigate}
    >
      <div className="merchant-page">
        <div className="merchant-page-header">
          <div>
            <h1>Sales Report</h1>
            <p>Overview of completed sales and revenue</p>
          </div>
        </div>

        {/* Date filter */}
        <div className="sales-filter">
          <div>
            <label htmlFor="startDate">Start Date</label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
          >
            Clear Filter
          </button>
          <button type="button" onClick={() => quickRange("week")}>Last 7 days</button>
          <button type="button" onClick={() => quickRange("month")}>This month</button>
          <button type="button" onClick={() => quickRange("year")}>This year</button>
        </div>

        {error && <p role="alert">{error}</p>}
        {loading && !error && <p>Loading report…</p>}

        {/* Sales statistics */}
        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <h3>Completed Orders</h3>
            <p>{report.orderCount}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Quantity Sold</h3>
            <p>{report.totalQuantity}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Revenue</h3>
            <p>{formatMoney(report.totalRevenue)}</p>
          </div>
        </div>

        {/* Weekly / monthly / annual summary */}
        <div className="dashboard-section">
          <h2>Sales Summary</h2>

          <div className="merchant-filter">
            <label htmlFor="period">Group by:</label>
            <select
              id="period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          </div>

          {periodSales.length === 0 ? (
            <p>No completed sales found for this date range.</p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>{periodName}</th>
                    <th>Transactions</th>
                    <th>Revenue</th>
                    <th>Top Product</th>
                  </tr>
                </thead>

                <tbody>
                  {periodSales.map((row) => (
                    <tr key={row.key}>
                      <td>{row.label}</td>
                      <td>{row.transactions}</td>
                      <td>{formatMoney(row.revenue)}</td>
                      <td>{row.topProduct}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sales per product */}
        <div className="dashboard-section">
          <h2>Sales by Product</h2>

          {report.byProduct.length === 0 ? (
            <p>No completed sales found for this date range.</p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {report.byProduct.map((row) => (
                    <tr key={row.productId}>
                      <td>{row.productName ?? "Product unavailable"}</td>
                      <td>
                        {row.unitsSold}
                        {row.unit ? ` ${row.unit}` : ""}
                      </td>
                      <td>{formatMoney(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detailed sales */}
        <div className="dashboard-section">
          <h2>Completed Order Details</h2>

          {report.details.length === 0 ? (
            <p>No completed orders to display.</p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Product</th>
                    <th>Customer</th>
                    <th>Quantity</th>
                    <th>Price per Unit</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {report.details.map((order) => (
                    <tr key={order._id}>
                      <td>{formatDate(order.dateOrdered)}</td>
                      <td>{formatTime(order.dateOrdered)}</td>
                      <td>{order.productName ?? "Product unavailable"}</td>
                      <td>{order.email}</td>
                      <td>
                        {order.orderQuantity}
                        {order.unit ? ` ${order.unit}` : ""}
                      </td>
                      <td>{formatMoney(order.priceAtOrder)}</td>
                      <td>{formatMoney(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MerchantLayout>
  );
}

export default SalesReport;
