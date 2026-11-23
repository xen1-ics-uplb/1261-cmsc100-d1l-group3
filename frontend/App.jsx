import { useState, useEffect } from "react";
import {
  signIn,
  signUp,
  api,
  hasToken,
  clearToken,
  setUnauthorizedHandler
} from "./services/client";
import {
  getProducts,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  checkout,
  getMyOrders,
  cancelOrder
} from "./services/shop";

// Customer pages
import Landing from "./pages/customer/Landing";
import SignUp from "./pages/customer/SignUp";
import SignIn from "./pages/customer/SignIn";
import Shop from "./pages/customer/Shop";
import CartPage from "./pages/customer/CartPage";
import MyOrders from "./pages/customer/MyOrders";

// Merchant pages
import MerchantSignIn from "./pages/merchant/MerchantSignIn";
import Products from "./pages/merchant/Products";
import Orders from "./pages/merchant/Orders";
import Users from "./pages/merchant/Users";
import Dashboard from "./pages/merchant/Dashboard";
import SalesReport from "./pages/merchant/SalesReport";

// Mock data (merchant side only; soon to be integrated with backend)
import {
  mockOrders,
  mockUsers
} from "./data/mockData";

import "./App.css";

// Same shape the backend returns for GET /api/cart
const EMPTY_CART = { items: [], itemCount: 0, totalQuantity: 0, total: 0 };

function App() {
  const [currentPage, setCurrentPage] = useState("landing");

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState(mockOrders);
  const [users, setUsers] = useState(mockUsers);

  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState(EMPTY_CART);
  const [myOrders, setMyOrders] = useState([]);

  // STARTUP ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

  useEffect(() => {
    // If any signed-in request gets a 401, end the session in the UI too
    setUnauthorizedHandler(handleSessionExpired);

    // Products are public, so everyone loads them
    loadProducts();

    // Restore the session after a page refresh
    if (!hasToken()) return;

    // Restore the session after a page refresh
    if (!hasToken()) return;

    api("/auth/me")
      .then((user) => {
        setCurrentUser(user);

        if (user.userType === "customer") {
          loadCart();
          setCurrentPage("shop");
        } else {
          setCurrentPage("dashboard");
        }
      })
      .catch(() => clearToken());
  }, []);

  /**
   * handleSessionExpired
   * Called by api() when a request with a token gets 401.
   * Clears everything about the user and returns to the landing page.
   */
  function handleSessionExpired() {
    setCurrentUser(null);
    setCart(EMPTY_CART);
    setCurrentPage("landing");
    setMyOrders([]);
  }

  // Page navigation
  function handleNavigate(page) {
    if (page === "logout") {
      clearToken();
      setCurrentUser(null);
      setCart(EMPTY_CART);
      setCurrentPage("landing");
      return;
    }

    const customerPages = ["shop", "cart", "my-orders"];

    const merchantPages = [
      "dashboard",
      "products",
      "orders",
      "users",
      "sales-report"
    ];

    if (customerPages.includes(page)) {
      if (!currentUser || currentUser.userType !== "customer") {
        setCurrentPage("signin");
        return;
      }
    }

    if (merchantPages.includes(page)) {
      if (!currentUser || currentUser.userType !== "merchant") {
        setCurrentPage("merchant-signin");
        return;
      }
    }

    setCurrentPage(page);
  }

  // Customer registration
  async function handleSignUp(newUser) {
    try {
      await signUp(newUser);
      return null;
    } catch (err) {
      return err.message;
    }
  }

  // Customer sign in
  async function handleSignIn(formData) {
    try {
      const user = await signIn(formData.email, formData.password, "customer");
      setCurrentUser(user);
      await loadCart();
      setCurrentPage("shop");
      return null;
    } catch (err) {
      return err.message;
    }
  }

  // Merchant sign in
  async function handleMerchantSignIn(formData) {
    try {
      const user = await signIn(formData.email, formData.password, "merchant");
      setCurrentUser(user);
      setCart(EMPTY_CART);
      setCurrentPage("dashboard");
      return null;
    } catch (err) {
      return err.message;
    }
  }

  // PRODUCT HANDLERS +++++++++++++++++++++++++++++++++++++++++++++++++++++

  /**
   * loadProducts
   * GET /api/products with optional { sortBy, order, type }.
   * Returns: null on success, or an error message.
   */
  async function loadProducts(params) {
    try {
      setProducts(await getProducts(params));
      return null;
    } catch (err) {
      return err.message;
    }
  }
  
  // CART HANDLERS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++
  // Every cart endpoint returns the whole updated cart, so each handler
  // just saves the response: { items, itemCount, totalQuantity, total }.

  /**
   * loadCart
   * GET /api/cart. Called after a customer signs in or the session is restored.
   * Returns: null on success, or an error message.
   */
  async function loadCart() {
    try {
      setCart(await getCart());
      return null;
    } catch (err) {
      return err.message;
    }
  }

  /**
   * handleAddToCart
   * POST /api/cart { productId, quantity: 1 }
   * Returns: null on success, or an error message (e.g. 400 over stock).
   */
  async function handleAddToCart(product) {
    try {
      setCart(await addToCart(product._id, 1));
      return null;
    } catch (err) {
      return err.message;
    }
  }

  /**
   * handleUpdateCartItem
   * PATCH /api/cart/:productId { quantity }
   * Returns: null on success, or an error message.
   */
  async function handleUpdateCartItem(productId, quantity) {
    try {
      setCart(await updateCartItem(productId, quantity));
      return null;
    } catch (err) {
      return err.message;
    }
  }

  /**
   * handleRemoveFromCart
   * DELETE /api/cart/:productId
   * Returns: null on success, or an error message.
   */
  async function handleRemoveFromCart(productId) {
    try {
      setCart(await removeCartItem(productId));
      return null;
    } catch (err) {
      return err.message;
    }
  }

  // CUSTOMER ORDER HANDLERS ++++++++++++++++++++++++++++++++++++++++++++++

  /**
   * handleCheckout
   * POST /api/orders. The backend turns the saved cart into Pending orders
   * and empties the cart. Stock does NOT change here (only on merchant confirm).
   * Returns: null on success, or an error message (400 empty cart / over stock).
   */
  async function handleCheckout() {
    try {
      await checkout();
      setCart(EMPTY_CART);
      return null;
    } catch (err) {
      return err.message;
    }
  }

    /**
   * loadMyOrders
   * GET /api/orders/mine (newest first, productId populated).
   * Returns: null on success, or an error message.
   */
  async function loadMyOrders() {
    try {
      setMyOrders(await getMyOrders());
      return null;
    } catch (err) {
      return err.message;
    }
  }

  /**
   * handleCancelOrder
   * PATCH /api/orders/:id/cancel, then reloads the list.
   * Returns: null on success, or an error message (400 not Pending).
   */
  async function handleCancelOrder(orderId) {
    try {
      await cancelOrder(orderId);
      return await loadMyOrders();
    } catch (err) {
      return err.message;
    }
  }

  // Add product to cart
  // function handleAddToCart(product) {
  //   setCartItems((currentItems) => {
  //     const existingItem = currentItems.find(
  //       (item) => item._id === product._id
  //     );

  //     const quantity = existingItem
  //       ? existingItem.orderQuantity
  //       : 0;

  //     if (quantity >= product.productQuantity) {
  //       return currentItems;
  //     }

  //     if (existingItem) {
  //       return currentItems.map((item) =>
  //         item._id === product._id
  //           ? {
  //               ...item,
  //               orderQuantity: item.orderQuantity + 1
  //             }
  //           : item
  //       );
  //     }

  //     return [
  //       ...currentItems,
  //       { ...product, orderQuantity: 1 }
  //     ];
  //   });
  // }

  // Remove product from cart
  // function handleRemoveFromCart(productId) {
  //   setCartItems((currentItems) =>
  //     currentItems.filter(
  //       (item) => item._id !== productId
  //     )
  //   );
  // }

  // Place customer order
  // function handlePlaceOrder(newOrders) {
  //   const savedOrders = newOrders.map((order, index) => ({
  //     ...order,
  //     _id: "mock-order-" + Date.now() + "-" + index
  //   }));

  //   setOrders((currentOrders) => [
  //     ...savedOrders,
  //     ...currentOrders
  //   ]);

  //   setProducts((currentProducts) =>
  //     currentProducts.map((product) => {
  //       const orderedItem = newOrders.find(
  //         (order) => order.productId === product._id
  //       );

  //       if (!orderedItem) {
  //         return product;
  //       }

  //       return {
  //         ...product,
  //         productQuantity:
  //           product.productQuantity - orderedItem.orderQuantity
  //       };
  //     })
  //   );

  //   setCartItems([]);
  // }

  // Cancel pending order
  // function handleCancelOrder(selectedOrder) {
  //   if (selectedOrder.orderStatus !== 0) {
  //     return;
  //   }

  //   setOrders((currentOrders) =>
  //     currentOrders.map((order) =>
  //       order._id === selectedOrder._id
  //         ? { ...order, orderStatus: 2 }
  //         : order
  //     )
  //   );

  //   setProducts((currentProducts) =>
  //     currentProducts.map((product) =>
  //       product._id === selectedOrder.productId
  //         ? {
  //             ...product,
  //             productQuantity:
  //               product.productQuantity + selectedOrder.orderQuantity
  //           }
  //         : product
  //     )
  //   );
  // }

  // Add merchant product
  function handleAddProduct(productData) {
    const newProduct = {
      ...productData,
      _id: "mock-product-" + Date.now()
    };

    setProducts((currentProducts) => [
      ...currentProducts,
      newProduct
    ]);
  }

  // Edit merchant product
  function handleEditProduct(productId, productData) {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product._id === productId
          ? { ...product, ...productData }
          : product
      )
    );
  }

  // Confirm pending order
  function handleConfirmOrder(selectedOrder) {
    if (selectedOrder.orderStatus !== 0) {
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order._id === selectedOrder._id
          ? { ...order, orderStatus: 1 }
          : order
      )
    );
  }

  // Promote customer to merchant
  function handlePromoteUser(selectedUser) {
    if (selectedUser.userType !== "customer") {
      return;
    }

    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user._id === selectedUser._id
          ? { ...user, userType: "merchant" }
          : user
      )
    );
  }

  // Total units in the cart, shown as "Cart (n)"
  const cartCount = cart.totalQuantity;

  // Landing
  if (currentPage === "landing") {
    return <Landing onNavigate={handleNavigate} />;
  }

  // Customer registration
  if (currentPage === "signup") {
    return (
      <SignUp
        onNavigate={handleNavigate}
        onSignUp={handleSignUp}
      />
    );
  }

  // Customer sign in
  if (currentPage === "signin") {
    return (
      <SignIn
        onNavigate={handleNavigate}
        onSignIn={handleSignIn}
      />
    );
  }

  // Merchant sign in
  if (currentPage === "merchant-signin") {
    return (
      <MerchantSignIn
        onNavigate={handleNavigate}
        onSignIn={handleMerchantSignIn}
      />
    );
  }

  // Customer Shop
  if (currentPage === "shop") {
    return (
      <Shop
        products={products}
        onLoadProducts={loadProducts}
        onAddToCart={handleAddToCart}
        onNavigate={handleNavigate}
        cartCount={cartCount}
      />
    );
  }

  // Customer Cart
  if (currentPage === "cart") {
    return (
      <CartPage
        cart={cart}
        onUpdateQuantity={handleUpdateCartItem}
        onRemove={handleRemoveFromCart}
        onCheckout={handleCheckout}
        onNavigate={handleNavigate}
      />
    );
  }

  // Customer My Orders
  if (currentPage === "my-orders") {
    return (
      <MyOrders
        orders={myOrders}
        onLoadOrders={loadMyOrders}
        onCancelOrder={handleCancelOrder}
        onNavigate={handleNavigate}
        cartCount={cartCount}
      />
    );
  }

  // Merchant Products
  if (currentPage === "products") {
    return (
      <Products
        products={products}
        onAddProduct={handleAddProduct}
        onEditProduct={handleEditProduct}
        onNavigate={handleNavigate}
      />
    );
  }

  // Merchant Orders
  if (currentPage === "orders") {
    return (
      <Orders
        orders={orders}
        products={products}
        onConfirmOrder={handleConfirmOrder}
        onNavigate={handleNavigate}
      />
    );
  }

  // Merchant Users
  if (currentPage === "users") {
    return (
      <Users
        users={users}
        onPromoteUser={handlePromoteUser}
        onNavigate={handleNavigate}
      />
    );
  }

  // Merchant Dashboard
  if (currentPage === "dashboard") {
    return (
      <Dashboard
        products={products}
        orders={orders}
        users={users}
        onNavigate={handleNavigate}
      />
    );
  }

  // Merchant Sales Report
  if (currentPage === "sales-report") {
    return (
      <SalesReport
        products={products}
        orders={orders}
        onNavigate={handleNavigate}
      />
    );
  }

  return <Landing onNavigate={handleNavigate} />;
}

export default App;