import { useState } from "react";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";

const EMPTY_FORM = {
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  password: ""
};

function SignUp({ onNavigate, onSignUp }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  // async + await: wait for the backend's answer before deciding what to show
  async function handleSubmit(event) {
    event.preventDefault();

    if (formData.password.length < 8) {
      setMessageType("error");
      setMessage("Password must be at least 8 characters.");
      return;
    }
  
    setSubmitting(true);

    // onSignUp returns null on success, or the backend's error message
    const error = await onSignUp({
      firstName: formData.firstName,
      middleName: formData.middleName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password
    });

    setSubmitting(false);

    if (error) {
      setMessageType("error");
      setMessage(error);
      return;
    }

    setMessageType("success");
    setMessage("Account created! You can now sign in.");
    setFormData(EMPTY_FORM);
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Sign up</h2>
        <p>Create your Kubo customer account.</p>

        <form onSubmit={handleSubmit}>
          <FormField
            label="First name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="Enter first name"
            required
          />

          <FormField
            label="Last name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Enter last name"
            required
          />

          <FormField
            label="Middle name (optional)"
            name="middleName"
            value={formData.middleName}
            onChange={handleChange}
            placeholder="Enter middle name"
          />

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
            placeholder="At least 8 characters"
            required
            minLength={8}
            autoComplete="new-password"
          />

          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="auth-link">
          Already have an account?{" "}
          <button onClick={() => onNavigate("signin")}>
            Sign in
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
        type={messageType}
        onClose={() => setMessage("")}
      />
    </div>
  );
}

export default SignUp;