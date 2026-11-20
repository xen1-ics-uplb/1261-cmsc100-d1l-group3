import { useState } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import Header from "../../components/Header";
import ProductList from "../../components/productList";

function Shop({ products, onAddToCart, onNavigate, cartCount }) {
  const [sortOrder, setSortOrder] = useState("default");

  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) =>
          activeCategory === "Crops"
            ? product.productType === 1
            : product.productType === 2
        );

  const sortedProducts = [...filteredProducts];

  if (sortOrder === "low-high") {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sortOrder === "high-low") {
    sortedProducts.sort((a, b) => b.price - a.price);
  }

  return (
    <CustomerLayout
      onNavigate={onNavigate}
      cartCount={cartCount}
    >
      <div className="shop-page">
        <Header
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <div className="shop-toolbar">
          <h2>Shop Products</h2>

          <div className="shop-sort">
            <label htmlFor="sortOrder">Sort by price:</label>

            <select
              id="sortOrder"
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value)
              }
            >
              <option value="default">Default</option>
              <option value="low-high">Low to High</option>
              <option value="high-low">High to Low</option>
            </select>
          </div>
        </div>

        <ProductList
          products={sortedProducts}
          onAddToCart={onAddToCart}
        />
      </div>
    </CustomerLayout>
  );
}

export default Shop;