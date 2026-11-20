import { useState } from "react";

import Landing from "./pages/customer/Landing";
import SignUp from "./pages/customer/SignUp";
import SignIn from "./pages/customer/SignIn";
import Shop from "./pages/customer/Shop";
import CartPage from "./pages/customer/CartPage";
import MyOrders from "./pages/customer/MyOrders";

import {
  mockProducts,
  mockOrders,
  mockUsers
} from "./data/mockData";

import "./App.css";

function App() {
  const [currentPage, setCurrentPage] = useState("landing");

  const [products, setProducts] = useState(mockProducts);
  const [users, setUsers] = useState(mockUsers);
  const [orders, setOrders] = useState(mockOrders);

  const [currentUser, setCurrentUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  // Page navigation
  function handleNavigate(page) {
    if (page === "logout") {
      setCurrentUser(null);
      setCartItems([]);
      setCurrentPage("landing");
      return;
    }

    if (
      ["shop", "cart", "my-orders"].includes(page) &&
      !currentUser
    ) {
      setCurrentPage("signin");
      return;
    }

    setCurrentPage(page);
  }

  // Customer registration
  function handleSignUp(newUser) {
    const email = newUser.email.trim().toLowerCase();

    const existingUser = users.find(
      (user) => user.email.toLowerCase() === email
    );

    if (existingUser) {
      return false;
    }

    const userToAdd = {
      _id: "mock-user-" + Date.now(),
      firstName: newUser.firstName,
      middleName: newUser.middleName || "",
      lastName: newUser.lastName,
      userType: "customer",
      email: email
    };

    setUsers((currentUsers) => [
      ...currentUsers,
      userToAdd
    ]);

    return true;
  }

  // Customer sign in
  function handleSignIn(formData) {
    const email = formData.email.trim().toLowerCase();

    const foundUser = users.find(
      (user) =>
        user.email.toLowerCase() === email &&
        user.userType === "customer"
    );

    if (!foundUser) {
      return false;
    }

    setCurrentUser(foundUser);
    setCurrentPage("shop");

    return true;
  }

  // Add product to cart
  function handleAddToCart(product) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item._id === product._id
      );

      const currentQuantity = existingItem
        ? existingItem.orderQuantity
        : 0;

      if (currentQuantity >= product.productQuantity) {
        return currentItems;
      }

      if (existingItem) {
        return currentItems.map((item) =>
          item._id === product._id
            ? {
                ...item,
                orderQuantity: item.orderQuantity + 1
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          orderQuantity: 1
        }
      ];
    });
  }

  // Remove product from cart
  function handleRemoveFromCart(productId) {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item._id !== productId
      )
    );
  }

  // Place order
  function handlePlaceOrder(newOrders) {
    const savedOrders = newOrders.map((order, index) => ({
      ...order,
      _id: "mock-order-" + Date.now() + "-" + index
    }));

    setOrders((currentOrders) => [
      ...savedOrders,
      ...currentOrders
    ]);

    // Update available product quantities
    setProducts((currentProducts) =>
      currentProducts.map((product) => {
        const orderedItem = newOrders.find(
          (order) => order.productId === product._id
        );

        if (!orderedItem) {
          return product;
        }

        return {
          ...product,
          productQuantity:
            product.productQuantity - orderedItem.orderQuantity
        };
      })
    );

    setCartItems([]);
  }

  // Cancel pending order
  function handleCancelOrder(selectedOrder) {
    if (selectedOrder.orderStatus !== 0) {
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order._id === selectedOrder._id
          ? { ...order, orderStatus: 2 }
          : order
      )
    );

    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product._id === selectedOrder.productId
          ? {
              ...product,
              productQuantity:
                product.productQuantity + selectedOrder.orderQuantity
            }
          : product
      )
    );
  }


  // Calculate total cart quantity
  const cartCount = cartItems.reduce(
    (total, item) => total + item.orderQuantity,
    0
  );

  // Customer page navigation
  if (currentPage === "landing") {
    return (
      <Landing onNavigate={handleNavigate} />
    );
  }

  if (currentPage === "signup") {
    return (
      <SignUp
        onNavigate={handleNavigate}
        onSignUp={handleSignUp}
      />
    );
  }

  if (currentPage === "signin") {
    return (
      <SignIn
        onNavigate={handleNavigate}
        onSignIn={handleSignIn}
      />
    );
  }

  if (currentPage === "shop") {
    return (
      <Shop
        products={products}
        onAddToCart={handleAddToCart}
        onNavigate={handleNavigate}
        cartCount={cartCount}
      />
    );
  }

  if (currentPage === "cart") {
    return (
      <CartPage
        items={cartItems}
        user={currentUser}
        onRemove={handleRemoveFromCart}
        onPlaceOrder={handlePlaceOrder}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === "my-orders") {
    return (
      <MyOrders
        orders={orders.filter(
          (order) => order.email === currentUser.email
        )}
        products={products}
        onCancelOrder={handleCancelOrder}
        onNavigate={handleNavigate}
        cartCount={cartCount}
      />
    );
  }

  if (currentPage === "merchant-signin") {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <h2>Merchant Sign In</h2>
          <p>Merchant pages will be implemented in Commit 4.</p>
          <button onClick={() => handleNavigate("landing")}>
            Back
          </button>
        </div>
      </div>
    );
  }

  return <Landing onNavigate={handleNavigate} />;
}

export default App;