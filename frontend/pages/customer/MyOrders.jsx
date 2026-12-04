import { useState, useEffect } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import DataTable from "../../components/common/DataTables";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Toast from "../../components/common/Toast";
import { formatMoney } from "../../utils/format";

function MyOrders({
  orders,
  onLoadOrders,
  onCancelOrder,
  onNavigate,
  cartCount
}) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState("");

  // Load this customer's orders from the backend when the page opens
  useEffect(() => {
    onLoadOrders().then((error) => {
      if (error) setMessage(error);
    });
  }, []);

  // The backend "populates" productId, so it is an object:
  // order.productId = { _id, productName, unit }, or null if the product was deleted
  const orderColumns = [
    {
      key: "productName",
      label: "Product",
      render: (order) => order.productId?.productName ?? "Product removed"
    },
    {
      key: "orderQuantity",
      label: "Quantity",
      render: (order) =>
        `${order.orderQuantity} ${order.productId?.unit ?? ""}`
    },
    {
      key: "priceAtOrder",
      label: "Price",
      render: (order) => formatMoney(order.priceAtOrder)
    },
    {
      key: "total",
      label: "Total",
      render: (order) => formatMoney(order.priceAtOrder * order.orderQuantity)
    },
    {
      key: "dateOrdered",
      label: "Date",
      render: (order) =>
        new Date(order.dateOrdered).toLocaleDateString("en-PH", {
          timeZone: "Asia/Manila", year: "numeric", month: "short", day: "2-digit"
        })
    },
    {
      key: "orderTime",
      label: "Time",
      render: (order) =>
        new Date(order.dateOrdered).toLocaleTimeString("en-PH", {
          timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: true
        })
    },
    {
      key: "orderStatus",
      label: "Status",
      render: (order) => (
        <StatusBadge status={order.orderStatus} />
      )
    },
    {
      key: "actions",
      label: "Action",
      render: (order) =>
        order.orderStatus === 0 ? (
          <Button
            variant="danger"
            onClick={() => setSelectedOrder(order)}
          >
            Cancel
          </Button>
        ) : (
          "No action"
        )
    }
  ];

  async function handleCancelOrder() {
    const order = selectedOrder;
    setSelectedOrder(null);

    const error = await onCancelOrder(order._id);
    if (error) setMessage(error);
  }

  return (
    <CustomerLayout
      onNavigate={onNavigate}
      cartCount={cartCount}
    >
      <div className="my-orders-page">
        <h2>My Orders</h2>

        <p>View and manage your previous orders.</p>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <p>You have no orders yet.</p>

            <Button onClick={() => onNavigate("shop")}>
              Start Shopping
            </Button>
          </div>
        ) : (
          <DataTable
            columns={orderColumns}
            data={orders}
          />
        )}

        <Button
          variant="secondary"
          onClick={() => onNavigate("shop")}
        >
          Back to Shop
        </Button>

        <Modal
          isOpen={selectedOrder !== null}
          title="Cancel Order"
          message="Are you sure you want to cancel this order?"
          confirmLabel="Yes, cancel order"
          closeLabel="Keep order"
          confirmVariant="danger"
          onConfirm={handleCancelOrder}
          onClose={() => setSelectedOrder(null)}
        />
      </div>

      <Toast
        message={message}
        type="error"
        onClose={() => setMessage("")}
      />
    </CustomerLayout>
  );
}

export default MyOrders;