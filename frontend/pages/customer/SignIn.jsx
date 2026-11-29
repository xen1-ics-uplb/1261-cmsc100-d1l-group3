import { useState } from "react";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";

function SignIn({ onNavigate, onSignIn }) {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    // onSignIn returns null on success (App switches to the shop),
    // or the error message to show
    const error = await onSignIn(formData);

    setSubmitting(false);

    if (error) {
      setMessage(error);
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
            autoComplete="email"
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter password"
            required
            autoComplete="current-password"
          />

          <Button type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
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