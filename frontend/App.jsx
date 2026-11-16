import { useState } from "react";
import Header from "./components/Header";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import "./App.css";

const initialProducts = [
  //Vegetables
  { id: 1, name: "Tomatoes", price: 50, category: "Vegetables" },
  { id: 2, name: "Eggplant", price: 40, category: "Vegetables" },
  { id: 3, name: "Cabbage", price: 60, category: "Vegetables" },

  //Fruits
  { id: 4, name: "Mangoes", price: 100, category: "Fruits" },
  { id: 5, name: "Bananas", price: 50, category: "Fruits" },
  { id: 6, name: "Watermelon", price: 80, category: "Fruits" },

  //Poultry
  { id: 7, name: "Chicken Breast", price: 180, category: "Poultry" },
  { id: 8, name: "Chicken Thigh", price: 150, category: "Poultry" },
  { id: 9, name: "Duck Eggs", price: 120, category: "Poultry" },
];

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  function handleAddToCart(product) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  }

  function handleRemoveFromCart(productId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
  }

  const filteredProducts =
    activeCategory === "All"
      ? initialProducts
      : initialProducts.filter(
          (product) => product.category === activeCategory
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
