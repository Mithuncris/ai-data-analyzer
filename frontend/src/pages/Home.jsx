import React, { useEffect, useState } from "react";

export default function Home() {
  const [user, setUser] = useState(null);
  const [csvFiles, setCsvFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch user info
        const userRes = await fetch("/api/user"); // backend endpoint to get user info
        if (!userRes.ok) throw new Error("Failed to fetch user info");
        const userData = await userRes.json();

        // Fetch CSV files metadata for the user
        const csvRes = await fetch("/api/csv-files"); // backend endpoint to get user's csv files
        if (!csvRes.ok) throw new Error("Failed to fetch CSV files");
        const csvData = await csvRes.json();

        setUser(userData);
        setCsvFiles(csvData);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div style={{ maxWidth: 900, margin: "2rem auto", padding: "0 1rem" }}>
      <header style={{ marginBottom: "2rem", borderBottom: "2px solid #eee" }}>
        <h1>Welcome, {user?.name || "User"}!</h1>
        <p>Email: {user?.email || "-"}</p>
      </header>

      <section style={{ backgroundColor: "#f9f9f9", padding: "1.5rem", borderRadius: 6 }}>
        <h2>Your Uploaded CSV Files</h2>
        {csvFiles.length === 0 ? (
          <p>No CSV files uploaded yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {csvFiles.map((file) => (
              <li
                key={file.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0.75rem 0",
                  borderBottom: "1px solid #ddd",
                }}
              >
                <div>
                  <strong>{file.filename}</strong>
                  <br />
                  <small>
                    Uploaded on {new Date(file.uploadDate).toLocaleString()}
                  </small>
                </div>
                <button
                  style={{
                    backgroundColor: "#007bff",
                    border: "none",
                    color: "white",
                    borderRadius: 4,
                    padding: "0.5rem 1rem",
                    cursor: "pointer",
                  }}
                  onClick={() => alert(`View or analyze file id: ${file.id}`)}
                >
                  View Details
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
