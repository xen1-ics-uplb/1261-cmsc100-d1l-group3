function ProductCard({ product, onAddToCart }) {
  return (
    <article className="product-card">
      <div className="product-picture">
        <span>{product.name}</span>
      </div>

      <div className="product-details">
        <h3>{product.productName}</h3>
        <p>₱{product.price.toLocaleString("en-PH")}</p>

        <button
          className="add-button"
          onClick={async () => {
            const error = await onAddToCart(product);
            if (error) alert(error);
          }}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
