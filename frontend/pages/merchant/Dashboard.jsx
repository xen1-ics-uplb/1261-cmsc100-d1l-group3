import MerchantLayout from "../../components/layouts/MerchantLayout";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";

function Dashboard({ products, orders, users, onNavigate }) {
  // Count all products
  const totalProducts = products.length;

  // Count all orders
  const totalOrders = orders.length;

  // Count customers only
  const totalCustomers = users.filter(
    (user) => user.userType === "customer"
  ).length;

  // Count pending orders
  const pendingOrders = orders.filter(
    (order) => order.orderStatus === 0
  ).length;

  // Count completed orders
  const completedOrders = orders.filter(
    (order) => order.orderStatus === 1
  );

  // Calculate revenue from completed orders only
  const totalRevenue = completedOrders.reduce(
    (total, order) =>
      total + order.priceAtOrder * order.orderQuantity,
    0
  );

  // Products with 5 or fewer items remaining
  const lowStockProducts = products.filter(
    (product) => product.productQuantity <= 5
  );

  // Show the first five orders
  const recentOrders = orders.slice(0, 5);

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

  // Format amounts in Philippine pesos
  function formatMoney(amount) {
    return "₱" + amount.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  return (
    <MerchantLayout
      activePage="dashboard"
      onNavigate={onNavigate}
    >
      <div className="merchant-page">
        <div className="merchant-page-header">
          <div>
            <h1>Merchant Dashboard</h1>
            <p>Overview of Kubo marketplace activity</p>
          </div>
        </div>

        {/* Dashboard statistics */}
        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <h3>Total Products</h3>
            <p>{totalProducts}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Orders</h3>
            <p>{totalOrders}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Customers</h3>
            <p>{totalCustomers}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Pending Orders</h3>
            <p>{pendingOrders}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Completed Orders</h3>
            <p>{completedOrders.length}</p>
          </div>

          <div className="dashboard-stat-card">
            <h3>Total Revenue</h3>
            <p>{formatMoney(totalRevenue)}</p>
          </div>
        </div>

        {/* Quick navigation */}
        <div className="dashboard-section">
          <h2>Quick Actions</h2>

          <div className="dashboard-actions">
            <Button onClick={() => onNavigate("products")}>
              Manage Products
            </Button>

            <Button onClick={() => onNavigate("orders")}>
              Manage Orders
            </Button>

            <Button onClick={() => onNavigate("sales-report")}>
              View Sales Report
            </Button>
          </div>
        </div>

        {/* Low stock section */}
        <div className="dashboard-section">
          <h2>Low Stock Alerts</h2>

          {lowStockProducts.length === 0 ? (
            <p>No products are low on stock.</p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Available Stock</th>
                    <th>Unit</th>
                  </tr>
                </thead>

                <tbody>
                  {lowStockProducts.map((product) => (
                    <tr key={product._id}>
                      <td>{product.productName}</td>
                      <td>{product.productQuantity}</td>
                      <td>{product.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="dashboard-section">
          <h2>Recent Orders</h2>

          {recentOrders.length === 0 ? (
            <p>No orders available.</p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Customer</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>{getProductName(order.productId)}</td>
                      <td>{order.email}</td>
                      <td>{order.orderQuantity}</td>
                      <td>
                        {formatMoney(
                          order.priceAtOrder * order.orderQuantity
                        )}
                      </td>
                      <td>
                        <StatusBadge status={order.orderStatus} />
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

export default Dashboard;