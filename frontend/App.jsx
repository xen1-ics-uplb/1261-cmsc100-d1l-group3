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
  deleteProduct,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  checkout,
  getMyOrders,
  cancelOrder,
  getAllOrders, 
  setOrderStatus, 
  getUsers, 
  promoteUser
} from "./services/shop";
import Toast from "./components/common/Toast"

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

import "./App.css";

// Same shape the backend returns for GET /api/cart
const EMPTY_CART = { items: [], itemCount: 0, totalQuantity: 0, total: 0 };

function App() {
  const [currentPage, setCurrentPage] = useState("landing");

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [notice, setNotice] = useState("");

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

    api("/auth/me")
      .then((user) => {
        setCurrentUser(user);

        if (user.userType === "customer") {
          loadCart();
          setCurrentPage("shop");
        } else {
          loadUsers();
          loadOrders();
          loadProducts();
          setCurrentPage("dashboard");
        }
      })
      .catch(() => clearToken());
  }, []);

  function resetSession() {
    setCurrentUser(null); setCart(EMPTY_CART); setMyOrders([]); setCurrentPage("landing");
  }
    
  /**
   * handleSessionExpired
   * Called by api() when a request with a token gets 401.
   * Clears everything about the user and returns to the landing page.
   */
  function handleSessionExpired() {
    resetSession();
    setNotice("Your session expired. Please sign in again.");
  }

  // Page navigation
  function handleNavigate(page) {
    if (page === "logout") {
      clearToken();
      resetSession();
      return;
    }

    if (page === "users" || page === "dashboard") {
      loadUsers();
    }

    if (page === "orders" || page === "dashboard") {
      loadOrders();
    }

    if (page === "products" || page === "dashboard") {
      loadProducts();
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

      // Refresh on every click, even on the page already open, so the customer
      // sees the merchant's latest changes (order status, prices, stock)
      if (page === "my-orders") loadMyOrders();
      if (page === "cart") loadCart();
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
      await Promise.all([
        loadUsers(),
        loadOrders(),
        loadProducts() // the customer Shop may have left a filtered list behind
      ]);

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

  // Add merchant product
  async function handleAddProduct(productData) {
    try {
      await api("/products", { method: "POST", body: productData });
      return await loadProducts();   // reload from the database
    } catch (err) {
      return err.message;
    }
  }

  // Edit merchant product
  async function handleEditProduct(productId, productData) {
    try {
      await api(`/products/${productId}`, { method: "PUT", body: productData });
      return await loadProducts();
    } catch (err) {
      return err.message;
    }
  }

  // Delete merchant product
  async function handleDeleteProduct(productId) {
    try {
      await deleteProduct(productId);
      return await loadProducts();
    } catch (err) {
      return err.message;
    }
  }

// Loads all orders into api
async function loadOrders() {
  try {
    setOrders(await getAllOrders());
    return null;
  } catch (err) {
    return err.message;
  }
}

// Confirm (1) or cancel (2) a pending order, then refresh orders and stock
async function handleSetOrderStatus(order, status) {
  try {
    await setOrderStatus(order._id, status);
    await Promise.all([loadOrders(), loadProducts()]);
    return null;
  } catch (err) {
    return err.message;
  }
}

// Loads all users into api
async function loadUsers() {
  try {
    const data = await getUsers(); // { totalCustomers, totalMerchants, users }
    setUsers(data.users);
    return null;
  } catch (err) {
    return err.message;
  }
}

// Promote user to merchant
async function handlePromoteUser(selectedUser) {
  try {
    await promoteUser(selectedUser._id);
    return await loadUsers();
  } catch (err) {
    return err.message;
  }
}

  // Total units in the cart, shown as "Cart (n)"
  const cartCount = cart.totalQuantity;

  // Landing
  if (currentPage === "landing") {
    return (<>
      <Landing onNavigate={handleNavigate} />
      <Toast message={notice} type="error" onClose={() => setNotice("")} />
    </>);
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
        setProducts={setProducts}
        onAddToCart={handleAddToCart}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        cart={cart}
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
        onDeleteProduct={handleDeleteProduct}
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
        onSetOrderStatus={handleSetOrderStatus}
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
      <SalesReport onNavigate={handleNavigate} />
    );
  }

  return <Landing onNavigate={handleNavigate} />;
}

export default App;