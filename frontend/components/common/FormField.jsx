function FormField({ label, name, type = "text", placeholder = "", ...rest }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} placeholder={placeholder} {...rest} />
    </div>
  );
}

export default FormField;