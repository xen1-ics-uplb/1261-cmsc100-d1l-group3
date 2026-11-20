import { useState } from "react";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";

function SignUp({ onNavigate, onSignUp }) {
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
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

    const newUser = {
      firstName: formData.firstName,
      middleName: formData.middleName,
      lastName: formData.lastName,
      userType: "customer",
      email: formData.email
    };

    const success = onSignUp(newUser);

    if (success) {
      setMessage("Account created! You can now sign in.");

      setFormData({
        firstName: "",
        middleName: "",
        lastName: "",
        email: "",
        password: ""
      });
    } else {
      setMessage("This email is already registered.");
    }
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
            Create account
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
        onClose={() => setMessage("")}
      />
    </div>
  );
}

export default SignUp;