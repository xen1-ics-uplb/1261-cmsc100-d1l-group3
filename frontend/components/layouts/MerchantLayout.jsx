function MerchantLayout({ children, activePage, onNavigate }) {
  const pages = [
    { label: "Dashboard", page: "dashboard" },
    { label: "Products", page: "products" },
    { label: "Orders", page: "orders" },
    { label: "Users", page: "users" },
    { label: "Sales Report", page: "sales-report" }
  ];

  return (
    <div className="merchant-layout">
      <aside className="merchant-sidebar">
        <h2>Kubo</h2>
        <p>DA Merchant</p>

        <nav className="merchant-nav">
          {pages.map((item) => (
            <button
              key={item.page}
              className={activePage === item.page ? "active" : ""}
              onClick={() => onNavigate(item.page)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          className="merchant-logout"
          onClick={() => onNavigate("logout")}
        >
          Log out
        </button>
      </aside>

      <main className="merchant-content">
        {children}
      </main>
    </div>
  );
}

export default MerchantLayout;