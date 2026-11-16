function CartItem({ item, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item-info">
        <span className="cart-item-name">{item.name}</span>
        <span className="cart-item-quantity">
          QTY: {item.quantity}
        </span>
      </div>

      <button
        className="delete-button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.name} from cart`}
      >
        ×
      </button>
    </div>
  );
}

export default CartItem;
