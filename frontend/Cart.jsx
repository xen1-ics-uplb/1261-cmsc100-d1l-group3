import CartItem from "./CartItem";

function Cart({ items, onRemove }) {
  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <aside className="cart-section">
      <h2>Shopping cart (Total: {totalItems})</h2>

      {items.length === 0 ? (
        <p className="empty-cart">There is nothing in the cart, please add more.</p>
      ) : (
        <div className="cart-list">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      <p className="cart-total">
        Total price: ₱
        {items
          .reduce(
            (total, item) => total + item.price * item.quantity,
            0
          )
          .toLocaleString("en-PH")}
      </p>
    </aside>
  );
}

export default Cart;
