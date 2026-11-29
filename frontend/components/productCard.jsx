function ProductCard({ product, onAddToCart, cart }) {
  const inCart = cart.items.find((item) => item.product._id === product._id)?.quantity ?? 0;
  const canAdd = inCart < product.productQuantity;
  return (
    <article className="product-card">
      <div className="product-picture">
        <span>{product.productName}</span>
      </div>

      <div className="product-details">
        <h3>{product.productName}</h3>

        <p>{product.productDescription}</p>

        <p>
          ₱{product.price.toLocaleString("en-PH")} / {product.unit}
        </p>

        <button
          className="add-button"
          onClick={() => onAddToCart(product)}
          disabled={!canAdd}
        >
          {product.productQuantity <= 0 ? "Out of stock" : canAdd ? "Add to cart" : "Max in cart"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
