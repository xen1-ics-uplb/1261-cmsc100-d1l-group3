import { useState } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import DataTable from "../../components/common/DataTables";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";

function MyOrders({
  orders,
  products,
  onCancelOrder,
  onNavigate,
  cartCount
}) {
  const [selectedOrder, setSelectedOrder] = useState(null);

  const orderColumns = [
    {
      key: "productName",
      label: "Product",
      render: (order) => {
        const product = products.find(
          (item) => item._id === order.productId
        );

        return product
          ? product.productName
          : "Product unavailable";
      }
    },
    {
      key: "orderQuantity",
      label: "Quantity"
    },
    {
      key: "priceAtOrder",
      label: "Price",
      render: (order) =>
        "₱" + order.priceAtOrder.toLocaleString("en-PH")
    },
    {
      key: "dateOrdered",
      label: "Date"
    },
    {
      key: "time",
      label: "Time"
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

  function handleCancelOrder() {
    onCancelOrder(selectedOrder);
    setSelectedOrder(null);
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
          onConfirm={handleCancelOrder}
          onClose={() => setSelectedOrder(null)}
        />
      </div>
    </CustomerLayout>
  );
}

export default MyOrders;