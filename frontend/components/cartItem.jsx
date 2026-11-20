function CartItem({ item, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item-info">
        <span className="cart-item-name">
          {item.productName}
        </span>

        <span className="cart-item-quantity">
          QTY: {item.orderQuantity}
        </span>
      </div>

      <button
        className="delete-button"
        onClick={() => onRemove(item._id)}
        aria-label={`Remove ${item.productName} from cart`}
      >
        ×
      </button>
    </div>
  );
}

export default CartItem;
