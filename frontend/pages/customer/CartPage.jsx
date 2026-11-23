import { useState } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Toast from "../../components/common/Toast";

const peso = (amount) => "₱" + amount.toLocaleString("en-PH");

function CartPage({
  cart,
  onUpdateQuantity,
  onRemove,
  onCheckout,
  onNavigate
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState("");

  // Every cart function returns null on success or an error message
  async function run(action) {
    const error = await action();
    if (error) setMessage(error);
  }

  async function handlePlaceOrder() {
    setModalOpen(false);

    const error = await onCheckout();

    if (error) {
      setMessage(error);
      return;
    }

    onNavigate("my-orders");
  }

  return (
    <CustomerLayout
      onNavigate={onNavigate}
      cartCount={cart.totalQuantity}
    >
      <div className="cart-page">
        <h2>Shopping Cart</h2>

        {cart.items.length === 0 ? (
          <div className="empty-cart-page">
            <p>Your shopping cart is empty.</p>

            <Button onClick={() => onNavigate("shop")}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="cart-page-list">
              {/* Backend shape: { product: {...}, quantity, lineTotal } */}
              {cart.items.map(({ product, quantity, lineTotal }) => (
                <div className="cart-page-item" key={product._id}>
                  <div>
                    <h3>{product.productName}</h3>

                    <p>
                      {peso(product.price)} / {product.unit}
                    </p>

                    <div className="cart-qty">
                      <Button
                        variant="secondary"
                        aria-label="Decrease quantity"
                        disabled={quantity <= 1}
                        onClick={() =>
                          run(() => onUpdateQuantity(product._id, quantity - 1))
                        }
                      >
                        −
                      </Button>

                      <span>
                        {quantity} {product.unit}
                      </span>

                      <Button
                        variant="secondary"
                        aria-label="Increase quantity"
                        disabled={quantity >= product.productQuantity}
                        onClick={() =>
                          run(() => onUpdateQuantity(product._id, quantity + 1))
                        }
                      >
                        +
                      </Button>
                    </div>

                    <p>Subtotal: {peso(lineTotal)}</p>
                  </div>

                  <Button
                    variant="danger"
                    onClick={() => run(() => onRemove(product._id))}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>

              <p>Total Items: {cart.totalQuantity}</p>

              <h2>Total: {peso(cart.total)}</h2>

              <p>Payment: Cash on delivery</p>

              <Button onClick={() => setModalOpen(true)}>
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
          message={`Place this order for ${peso(cart.total)}? You'll pay cash on delivery.`}
          onConfirm={handlePlaceOrder}
          onClose={() => setModalOpen(false)}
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

export default CartPage;