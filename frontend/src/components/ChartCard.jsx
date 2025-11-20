/* ================== ChartCard.jsx ================== */
import { Line } from "react-chartjs-2";


export function ChartCard({ title, data }) {
return (
<div className="chart-card">
<h3>{title}</h3>
<Line data={data} />
</div>
);
}