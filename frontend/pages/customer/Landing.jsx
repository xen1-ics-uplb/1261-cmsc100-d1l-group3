import Button from "../../components/common/Button";

function Landing({ onNavigate }) {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <h1>Kubo</h1>
      </header>

      <main className="landing-content">
        <h2>Welcome to Kubo!</h2>

        <p>
          Fresh local products, directly from our farmers.
        </p>

        <div className="landing-options">
          <div className="landing-card">
            <h3>Customers</h3>

            <p>
              Shop for fresh crops and poultry products
              from local farmers.
            </p>

            <div className="landing-buttons">
              <Button onClick={() => onNavigate("signup")}>
                Sign up
              </Button>

              <Button
                variant="secondary"
                onClick={() => onNavigate("signin")}
              >
                Sign in
              </Button>
            </div>
          </div>

          <div className="landing-card">
            <h3>DA Merchant</h3>

            <p>
              Manage products, orders, users, and sales
              reports for the marketplace.
            </p>

            <Button
              onClick={() => onNavigate("merchant-signin")}
            >
              Sign in
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Landing;