import { useState } from "react";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";
import { signIn } from "../../services/client";

function SignIn({ onNavigate, onSignIn }) {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const success = onSignIn(formData);

    if (!success) {
      setMessage("Customer account not found. Please sign up first.");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Sign in</h2>

        <p>Welcome back to Kubo!</p>

        <form onSubmit={handleSubmit}>
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@example.com"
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

        <p className="auth-link">
          No account yet?{" "}
          <button onClick={() => onNavigate("signup")}>
            Sign up
          </button>
        </p>

        <Button
          variant="secondary"
          onClick={() => onNavigate("landing")}
        >
          Back
        </Button>
      </div>

      <Toast
        message={message}
        type="error"
        onClose={() => setMessage("")}
      />
    </div>
  );
}

export default SignIn;