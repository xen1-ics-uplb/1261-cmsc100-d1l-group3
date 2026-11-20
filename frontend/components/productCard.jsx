function ProductCard({ product, onAddToCart }) {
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
          disabled={product.productQuantity <= 0}
        >
          {product.productQuantity > 0 ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
