import React, { useState } from "react";
import axios from "axios";

const ThumbnailUpload = ({ onUpload }) => {
  const [preview, setPreview] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post("http://localhost:5000/api/upload-thumbnail", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    onUpload(res.data.thumbnail_url);
  };

  return (
    <div>
      <input type="file" accept="image/*" onChange={handleFile} />

      {preview && (
        <img
          src={preview}
          alt="Preview"
          style={{ width: 150, marginTop: 10, borderRadius: 6 }}
        />
      )}
    </div>
  );
};

export default ThumbnailUpload;
