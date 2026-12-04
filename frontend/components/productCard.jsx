import { formatMoney } from "../utils/format";

function ProductCard({ product, onAddToCart, cart }) {
  const inCart = cart.items.find((item) => item.product._id === product._id)?.quantity ?? 0;
  const canAdd = inCart < product.productQuantity;
  const isPoultry = product.productType === 2;
  // Optional frontend display only: no changes to the database schema.
  const photo = product.imageUrl || product.productImage || product.image || "";

  return (
    <article className="product-card">
      <div className={`product-picture ${isPoultry ? "poultry" : "crops"}`}>
        {photo ? (
          <img src={photo} alt={product.productName} loading="lazy" />
        ) : (
          <span className="product-illustration" aria-hidden="true">
            {isPoultry ? "🥚" : "🌿"}
          </span>
        )}
        <span className="product-category">{isPoultry ? "Poultry" : "Crops"}</span>
      </div>

      <div className="product-details">
        <h3>{product.productName}</h3>
        <p className="product-description">{product.productDescription}</p>
        <p className="product-price">
          {formatMoney(product.price)} <small>/ {product.unit}</small>
        </p>
        <p className="product-stock">{product.productQuantity} {product.unit} available</p>
        <button className="add-button" onClick={() => onAddToCart(product)} disabled={!canAdd}>
          {product.productQuantity <= 0 ? "Out of stock" : canAdd ? "Add to cart" : "Max in cart"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
