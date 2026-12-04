import { useState, useEffect } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import { getSalesReport } from "../../services/shop";

const EMPTY_REPORT = {
  totalRevenue: 0,
  totalQuantity: 0,
  orderCount: 0,
  byProduct: [],
  details: []
};

// Formatting for UI

function formatMoney(amount) {
  return "₱" + amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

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
 * count, filters by date and adds everything up; this page sends the date range
 * and displays what comes back.
 */
function SalesReport({ onNavigate }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [report, setReport] = useState(EMPTY_REPORT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Ask the backend again whenever the date range changes
  useEffect(() => {
    if (startDate && endDate && startDate > endDate) {
      setError("The start date must be on or before the end date.");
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
                      <td>{order.orderQuantity}</td>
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