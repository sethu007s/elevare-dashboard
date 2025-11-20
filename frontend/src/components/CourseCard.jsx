/* ================== CourseCard.jsx ================== */
export function CourseCard({ name, duration, price }) {
return (
<div className="course-card">
<h2>{name}</h2>
<p>Duration: {duration}</p>
<p>Price: ₹{price}</p>
</div>
);
}