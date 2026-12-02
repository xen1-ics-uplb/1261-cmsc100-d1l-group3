import ProductCard from "./ProductCard";

function ProductList({ products, onAddToCart }) {
  return (
    <section className="product-section">
      <h2>Our Products</h2>

      <div className="product-grid">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))
        ) : (
          <p>Nothing in here.</p>
        )}
      </div>
    </section>
  );
}

export default ProductList;
