function Button({ children, type = "button", variant = "primary", ...rest }) {
  return (
    <button type={type} className={`common-button ${variant}`} {...rest}>
      {children}
    </button>
  );
}

export default Button;