import React from "react";

export default function CourseForm({ formData, setFormData, onSubmit, buttonLabel }) {
  return (
    <form onSubmit={onSubmit} className="form-container">

      <label>Course Title</label>
      <input
        type="text"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />

      <label>Description</label>
      <textarea
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <label>Price</label>
      <input
        type="number"
        value={formData.price}
        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        required
      />

      <label>Duration</label>
      <input
        type="text"
        value={formData.duration}
        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
      />

      <label>Mode</label>
      <select
        value={formData.mode}
        onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
      >
        <option value="Online">Online</option>
        <option value="Offline">Offline</option>
        <option value="Hybrid">Hybrid</option>
      </select>

      <label>Thumbnail URL</label>
      <input
        type="text"
        value={formData.thumbnail}
        onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
      />

      <button type="submit" className="btn-submit">{buttonLabel}</button>
    </form>
  );
}
