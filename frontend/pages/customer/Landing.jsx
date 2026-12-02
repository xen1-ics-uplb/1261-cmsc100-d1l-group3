import Button from "../../components/common/Button";
import logo from "../../assets/logos/dark-kubo-icon.png";
import heroImage from "../../assets/images/landing-page-img.jpg";

function Landing({ onNavigate }) {
  const benefits = [
    {
      icon: "🌱",
      title: "Fresh and Local",
      text: "Crops and poultry products straight from local farmers."
    },
    {
      icon: "🤝",
      title: "Supports Farmers",
      text: "Your purchase goes directly to the people who grew your food."
    },
    {
      icon: "🛒",
      title: "Easy to Order",
      text: "Browse, add to cart, and track your orders in one place."
    }
  ];

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-brand">
          <img src={logo} alt="Kubo logo" className="landing-logo" />
          <h1>Kubo</h1>
        </div>
      </header>

      <section
        className="landing-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url(${heroImage})`
        }}
      >
        <h2>Fresh local products, directly from our farmers.</h2>
      </section>

      <main className="landing-main">
        <div className="landing-info">
          <h3>Kubo makes it easy to shop for what the Philippines' farmers grows best.</h3>

          <p className="landing-subtitle">Key Benefits of Kubo:</p>

          <ul className="landing-benefits">
            {benefits.map((item) => (
              <li key={item.title}>
                <span className="benefit-icon">{item.icon}</span>
                <p>
                  <strong>{item.title}:</strong> {item.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="landing-side">
          <aside className="landing-card">
            <h3>START SHOPPING!</h3>
            <p className="landing-card-lead">Create a free customer account</p>
            <p className="landing-card-text">
              Sign up in minutes and start ordering fresh products.
            </p>

            <div className="landing-buttons">
              <Button onClick={() => onNavigate("signup")}>Sign up</Button>
              <Button variant="secondary" onClick={() => onNavigate("signin")}>
                Sign in
              </Button>
            </div>
          </aside>

          <aside className="landing-card">
            <h3>DA MERCHANT</h3>
            <p className="landing-card-text">
              Manage products, orders, users, and sales reports.
            </p>

            <div className="landing-buttons">
              <Button onClick={() => onNavigate("merchant-signin")}>
                Merchant sign in
              </Button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Landing;
