import { useState } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";

function CartPage({
  items,
  user,
  onRemove,
  onPlaceOrder,
  onNavigate
}) {
  const [modalOpen, setModalOpen] = useState(false);

  const totalItems = items.reduce(
    (total, item) => total + item.orderQuantity,
    0
  );

  const totalPrice = items.reduce(
    (total, item) =>
      total + item.price * item.orderQuantity,
    0
  );

  function handlePlaceOrder() {
    const now = new Date();

    const dateOrdered =
      now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0");

    const time = now.toLocaleTimeString("en-PH", {
      hour: "2-digit",
      minute: "2-digit"
    });

    const newOrders = items.map((item) => ({
      productId: item._id,
      orderQuantity: item.orderQuantity,
      orderStatus: 0,
      priceAtOrder: item.price,
      email: user.email,
      dateOrdered: dateOrdered,
      time: time
    }));

    onPlaceOrder(newOrders);

    setModalOpen(false);
    onNavigate("my-orders");
  }

  return (
    <CustomerLayout
      onNavigate={onNavigate}
      cartCount={totalItems}
    >
      <div className="cart-page">
        <h2>Shopping Cart</h2>

        {items.length === 0 ? (
          <div className="empty-cart-page">
            <p>Your shopping cart is empty.</p>

            <Button onClick={() => onNavigate("shop")}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="cart-page-list">
              {items.map((item) => (
                <div className="cart-page-item" key={item._id}>
                  <div>
                    <h3>{item.productName}</h3>

                    <p>
                      ₱{item.price.toLocaleString("en-PH")} / {item.unit}
                    </p>

                    <p>Quantity: {item.orderQuantity}</p>

                    <p>
                      Subtotal: ₱
                      {(item.price * item.orderQuantity)
                        .toLocaleString("en-PH")}
                    </p>
                  </div>

                  <Button
                    variant="danger"
                    onClick={() => onRemove(item._id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>

              <p>Total Items: {totalItems}</p>

              <h2>
                Total: ₱{totalPrice.toLocaleString("en-PH")}
              </h2>

              {!user?.email && (
                <p>Please sign in before placing an order.</p>
              )}

              <Button
                disabled={!user?.email}
                onClick={() => setModalOpen(true)}
              >
                Place Order
              </Button>

              <Button
                variant="secondary"
                onClick={() => onNavigate("shop")}
              >
                Continue Shopping
              </Button>
            </div>
          </>
        )}

        <Modal
          isOpen={modalOpen}
          title="Confirm Order"
          message={`Are you sure you want to place this order for ₱${totalPrice.toLocaleString("en-PH")}?`}
          onConfirm={handlePlaceOrder}
          onClose={() => setModalOpen(false)}
        />
      </div>
    </CustomerLayout>
  );
}

export default CartPage;