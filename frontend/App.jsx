import { useState } from "react";
import Header from "./components/Header";
import ProductList from "./components/productList";
import Cart from "./components/Cart";
import { mockProducts } from "./data/mockData";
import "./App.css";

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  function handleAddToCart(product) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item._id === product._id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item._id === product._id
            ? { ...item, orderQuantity: item.orderQuantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, orderQuantity: 1 }];
    });
  }

  function handleRemoveFromCart(productId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item._id !== productId)
    );
  }

  const filteredProducts =
    activeCategory === "All"
      ? mockProducts
      : mockProducts.filter((product) =>
          activeCategory === "Crops"
            ? product.productType === 1
            : product.productType === 2
        );

  return (
    <div className="store">
      <Header
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <main className="store-layout">
        <ProductList
          products={filteredProducts}
          onAddToCart={handleAddToCart}
        />

        <Cart
          items={cartItems}
          onRemove={handleRemoveFromCart}
        />
      </main>
    </div>
  );
}

export default App;
