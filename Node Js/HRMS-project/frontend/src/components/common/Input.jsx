const Input = ({ label, ...props }) => {
  return (
    <label className="input-group">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
};

export default Input;
