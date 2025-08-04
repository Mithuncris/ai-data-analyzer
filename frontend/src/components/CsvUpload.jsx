import React from "react";
import { useState } from "react";
import API from "../api";

export default function CsvUpload() {
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState(null);

  const upload = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Not logged in");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await API.post("/upload-csv/", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResponse(res.data);
    } catch (err) {
      alert("Upload failed");
    }
  };

  return (
    <div>
      <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={upload}>Upload CSV</button>
      {response && (
        <div>
          <h3>Uploaded by: {response.uploaded_by}</h3>
          <p>Filename: {response.filename}</p>
          <p>Columns: {response.columns.join(", ")}</p>
          <h4>Sample Rows:</h4>
          <pre>{JSON.stringify(response.sample_rows, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
