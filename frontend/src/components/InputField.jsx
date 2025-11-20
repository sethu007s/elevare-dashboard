/* ================== InputField.jsx ================== */
export function InputField({ label, value, onChange }) {
return (
<div className="input-field">
<label>{label}</label>
<input value={value} onChange={(e) => onChange(e.target.value)} />
</div>
);
}