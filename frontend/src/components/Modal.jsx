/* ================== Modal.jsx ================== */
export function Modal({ show, onClose, children }) {
if (!show) return null;
return (
<div className="modal-overlay">
<div className="modal-box">
<button className="close-btn" onClick={onClose}>X</button>
{children}
</div>
</div>
);
}