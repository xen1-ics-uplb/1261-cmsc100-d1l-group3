function CustomerLayout({ children, onNavigate, cartCount = 0 }) {
  return (
    <div className="customer-layout">
      <header className="customer-header">
        <h1>Kubo</h1>

        <nav className="customer-nav">
          <button onClick={() => onNavigate("shop")}>
            Shop
          </button>

          <button onClick={() => onNavigate("my-orders")}>
            My Orders
          </button>

          <button onClick={() => onNavigate("cart")}>
            Cart ({cartCount})
          </button>

          <button onClick={() => onNavigate("logout")}>
            Log out
          </button>
        </nav>
      </header>

      <main className="customer-content">
        {children}
      </main>
    </div>
  );
}

export default CustomerLayout;