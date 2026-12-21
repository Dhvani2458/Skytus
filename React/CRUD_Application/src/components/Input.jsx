
function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  inputRef,
}) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <input
        ref={inputRef}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
      />
    </div>
  );
}

export default Input;
