export const currency = (v) => `₹ ${Number(v || 0).toLocaleString("en-IN")}`;
export const dateShort = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN") : "-";
