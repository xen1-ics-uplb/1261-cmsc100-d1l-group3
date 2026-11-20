import { useState } from "react";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";

function MerchantSignIn({ onNavigate, onSignIn }) {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const success = onSignIn(formData);

    if (!success) {
      setMessage("Merchant account not found.");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>DA Merchant Sign In</h2>
        <p>Sign in to manage the Kubo marketplace.</p>

        <form onSubmit={handleSubmit}>
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="merchant@example.com"
            required
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter password"
            required
          />

          <Button type="submit">
            Sign in
          </Button>
        </form>

        <div style={{ marginTop: "20px" }}>
          <Button
            variant="secondary"
            onClick={() => onNavigate("landing")}
          >
            Back to Landing
          </Button>
        </div>
      </div>

      <Toast
        message={message}
        type="error"
        onClose={() => setMessage("")}
      />
    </div>
  );
}

export default MerchantSignIn;