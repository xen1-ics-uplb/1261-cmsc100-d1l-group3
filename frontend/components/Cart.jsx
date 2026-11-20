import CartItem from "./cartItem";

function Cart({ items, onRemove }) {
  const totalItems = items.reduce(
    (total, item) => total + item.orderQuantity,
    0
  );

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.orderQuantity,
    0
  );

  return (
    <aside className="cart-section">
      <h2>Shopping cart (Total: {totalItems})</h2>

      {items.length === 0 ? (
        <p className="empty-cart">
          There is nothing in the cart, please add more.
        </p>
      ) : (
        <div className="cart-list">
          {items.map((item) => (
            <CartItem
              key={item._id}
              item={item}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      <p className="cart-total">
        Total price: ₱{totalPrice.toLocaleString("en-PH")}
      </p>
    </aside>
  );
}

export default Cart;
