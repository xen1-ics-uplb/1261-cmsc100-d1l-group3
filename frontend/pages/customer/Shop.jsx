import { useState, useEffect } from "react";
import CustomerLayout from "../../components/layouts/CustomerLayout";
import Header from "../../components/Header";
import ProductList from "../../components/productList";
import Toast from "../../components/common/Toast";

function Shop({ products, onLoadProducts, onAddToCart, onNavigate, cartCount }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // Ask the BACKEND for the products every time the category or sort changes.
  // The backend does the filtering and sorting: GET /api/products?sortBy=&order=&type=
  useEffect(() => {
    const type =
      activeCategory === "All" ? undefined
      : activeCategory === "Crops" ? 1
      : 2;

    onLoadProducts({ sortBy, order, type }).then((error) => {
      if (error) {
        setMessageType("error");
        setMessage(error);
      }
    });
  }, [activeCategory, sortBy, order]);

  async function handleAddToCart(product) {
    const error = await onAddToCart(product);

    if (error) {
      setMessageType("error");
      setMessage(error);
    } else {
      setMessageType("success");
      setMessage(`${product.productName} added to cart.`);
    }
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
            <label htmlFor="sortBy">Sort by:</label>

            <select
              id="sortBy"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="name">Name</option>
              <option value="type">Type</option>
              <option value="price">Price</option>
              <option value="quantity">Stock</option>
            </select>

            <select
              id="sortOrder"
              aria-label="Sort order"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>

        <ProductList
          products={products}
          onAddToCart={handleAddToCart}
        />
      </div>

      <Toast
        message={message}
        type={messageType}
        onClose={() => setMessage("")}
      />
    </CustomerLayout>
  );
}

export default Shop;