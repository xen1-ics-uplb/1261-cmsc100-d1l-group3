import logo from "../../assets/logos/dark-kubo-icon.png";

function CustomerLayout({ children, onNavigate, cartCount = 0 }) {
  return (
    <div className="customer-layout">
      <header className="customer-header">
        <div className="customer-brand" onClick={() => onNavigate("shop")}>
          <img src={logo} alt="Kubo logo" className="customer-logo" />
          <h1>Kubo</h1>
        </div>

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
