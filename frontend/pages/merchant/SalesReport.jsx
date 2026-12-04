import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";

function SalesReport({ products, orders, onNavigate }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [period, setPeriod] = useState("weekly"); // "weekly" | "monthly" | "annual"
  
  const toYMD = (d) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(d);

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

  // Get completed orders only
  const completedOrders = orders.filter(
    (order) => order.orderStatus === 1
  );

  // Formatting for readability
  function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-PH", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "short",
      day: "2-digit"
    });
  }

  function formatTime(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-PH", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });
  }

  // Filter completed orders by date
  const filteredOrders = completedOrders.filter((order) => {
    const orderDate = new Date(order.dateOrdered);

    if (isNaN(orderDate.getTime())) return false;

    const phDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(orderDate);

    if (startDate && phDate < startDate) return false;
    if (endDate && phDate > endDate) return false;

    return true;
  });

  // Calculate total revenue
  const totalRevenue = filteredOrders.reduce(
    (total, order) =>
      total + order.priceAtOrder * order.orderQuantity,
    0
  );

  // Find the name of a product
  function getProductName(productId) {
    if (!productId) return "Product unavailable";

    // Handle populated product objects
    if (typeof productId === "object") {
      return productId.productName || "Product unavailable";
    }

    // Handle product IDs
    const product = products.find(
      (item) => item._id === productId
    );

    return product ? product.productName : "Product unavailable";
  }

  // Format prices
  function formatMoney(amount) {
    return "₱" + amount.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Build sales summary for each product
  const productSales = [];

  filteredOrders.forEach((order) => {
    const id = order.productId?._id ?? order.productId ?? "deleted";
    const existingProduct = productSales.find((item) => item.productId === id);
    const orderRevenue = order.priceAtOrder * order.orderQuantity;

    if (existingProduct) {
      existingProduct.quantity += order.orderQuantity;
      existingProduct.revenue += orderRevenue;
    } else {
      productSales.push({
        productId: id,
        productName: getProductName(order.productId),
        quantity: order.orderQuantity,
        unit: order.productId?.unit ?? "",
        revenue: orderRevenue
      });
    }
  });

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

  // Build one summary row per period
  const periodMap = {};

  filteredOrders.forEach((order) => {
    const { key, label } = periodOf(order.dateOrdered);
    const revenue = order.priceAtOrder * order.orderQuantity;
    const name = getProductName(order.productId);

    if (!periodMap[key]) {
      periodMap[key] = { key, label, transactions: 0, revenue: 0, byProduct: {} };
    }

    const row = periodMap[key];
    row.transactions += 1;
    row.revenue += revenue;
    row.byProduct[name] = (row.byProduct[name] || 0) + revenue;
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
              onChange={(event) =>
                setStartDate(event.target.value)
              }
            />
          </div>

          <div>
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(event) =>
                setEndDate(event.target.value)
              }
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

        {/* Sales statistics */}
        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <h3>Completed Orders</h3>
            <p>{filteredOrders.length}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Revenue</h3>
            <p>{formatMoney(totalRevenue)}</p>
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

          {productSales.length === 0 ? (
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
                  {productSales.map((product) => (
                    <tr key={product.productId}>
                      <td>{product.productName}</td>
                      <td>{product.quantity} {product.unit}</td>
                      <td>{formatMoney(product.revenue)}</td>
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

          {filteredOrders.length === 0 ? (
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
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td>{formatDate(order.dateOrdered)}</td>
                      <td>{formatTime(order.dateOrdered)}</td>
                      <td>{getProductName(order.productId)}</td>
                      <td>{order.email}</td>
                      <td>{order.orderQuantity}</td>
                      <td>{formatMoney(order.priceAtOrder)}</td>
                      <td>
                        {formatMoney(
                          order.priceAtOrder * order.orderQuantity
                        )}
                      </td>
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