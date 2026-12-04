import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import DataTable from "../../components/common/DataTables";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Toast from "../../components/common/Toast";
import { formatMoney } from "../../utils/format";

function Orders({ orders, products, onSetOrderStatus, onNavigate }) {
  const [pending, setPending] = useState(null); // { order, status }
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  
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

  async function handleStatusChange() {
    const { order, status } = pending;
    setPending(null);
    const error = await onSetOrderStatus(order, status);
    if (error) setMessage(error);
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
      render: (order) => formatMoney(order.priceAtOrder * order.orderQuantity)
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
      key: "orderTime",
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
          <div className="merchant-form-actions">
            <Button onClick={() => setPending({ order, status: 1 })}>Confirm</Button>
            <Button variant="danger" onClick={() => setPending({ order, status: 2 })}>Cancel</Button>
          </div>
        ) : "No action"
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
          isOpen={pending !== null}
          title={pending?.status === 2 ? "Cancel Order" : "Confirm Order"}
          message={
            pending
              ? `${pending.status === 2 ? "Cancel" : "Mark as completed"}: ${getProductName(pending.order.productId)} ordered by ${pending.order.email}?`
              : ""
          }
          confirmLabel={pending?.status === 2 ? "Yes, cancel order" : "Mark completed"}
          closeLabel={pending?.status === 2 ? "Keep order" : "Back"}
          confirmVariant={pending?.status === 2 ? "danger" : "primary"}
          onConfirm={handleStatusChange}
          onClose={() => setPending(null)}
        />
        <Toast message={message} type="error" onClose={() => setMessage("")} />
      </div>
    </MerchantLayout>
  );
}

export default Orders;