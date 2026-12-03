import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";

function SalesReport({ products, orders, onNavigate }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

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

  // Calculate total quantity sold
  const totalQuantity = filteredOrders.reduce(
    (total, order) => total + order.orderQuantity,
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
    const existingProduct = productSales.find(
      (item) => item.productId === order.productId
    );

    const orderRevenue =
      order.priceAtOrder * order.orderQuantity;

    if (existingProduct) {
      existingProduct.quantity += order.orderQuantity;
      existingProduct.revenue += orderRevenue;
    } else {
      productSales.push({
        productId: order.productId,
        productName: getProductName(order.productId),
        quantity: order.orderQuantity,
        revenue: orderRevenue
      });
    }
  });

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
        </div>

        {/* Sales statistics */}
        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <h3>Completed Orders</h3>
            <p>{filteredOrders.length}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Quantity Sold</h3>
            <p>{totalQuantity}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Revenue</h3>
            <p>{formatMoney(totalRevenue)}</p>
          </div>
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
                      <td>{product.quantity}</td>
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