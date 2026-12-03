import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import DataTable from "../../components/common/DataTables";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";

function Orders({ orders, products, onConfirmOrder, onNavigate }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filter, setFilter] = useState("all");

  const filteredOrders = orders.filter((order) => {
    if (filter === "all") {
      return true;
    }

    return order.orderStatus === Number(filter);
  });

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

  function handleConfirm() {
    if (selectedOrder && selectedOrder.orderStatus === 0) {
      onConfirmOrder(selectedOrder);
    }

    setSelectedOrder(null);
  }

  const columns = [
    {
      key: "productId",
      label: "Product",
      render: (order) => getProductName(order.productId)
    },
    { key: "email", label: "Customer" },
    { key: "orderQuantity", label: "Quantity" },
    {
      key: "priceAtOrder",
      label: "Total",
      render: (order) =>
        "₱" + (order.priceAtOrder * order.orderQuantity)
          .toLocaleString("en-PH")
    },

    {
      key: "dateOrdered",
      label: "Date",
      render: (order) => {
        if (!order.dateOrdered) return "N/A";

        return new Date(order.dateOrdered).toLocaleDateString("en-PH", {
          timeZone: "Asia/Manila",
          year: "numeric",
          month: "short",
          day: "2-digit"
        });
      }
    },

    {
      key: "dateOrdered",
      label: "Time",
      render: (order) => {
        if (!order.dateOrdered) return "N/A";

        return new Date(order.dateOrdered).toLocaleTimeString("en-PH", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        });
      }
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
          <Button onClick={() => setSelectedOrder(order)}>
            Confirm
          </Button>
        ) : (
          "No action"
        )
    }
  ];

  return (
    <MerchantLayout
      activePage="orders"
      onNavigate={onNavigate}
    >
      <div className="merchant-page">
        <div className="merchant-page-header">
          <h1>Orders</h1>
        </div>

        <div className="merchant-filter">
          <label htmlFor="orderFilter">Filter by status:</label>

          <select
            id="orderFilter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All Orders</option>
            <option value="0">Pending</option>
            <option value="1">Completed</option>
            <option value="2">Canceled</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          data={filteredOrders}
        />

        <Modal
          isOpen={selectedOrder !== null}
          title="Confirm Order"
          message={
            selectedOrder
              ? `Mark ${getProductName(selectedOrder.productId)} ordered by ${selectedOrder.email} as completed?`
              : ""
          }
          onConfirm={handleConfirm}
          onClose={() => setSelectedOrder(null)}
        />
      </div>
    </MerchantLayout>
  );
}

export default Orders;