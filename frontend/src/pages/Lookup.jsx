import { useState } from "react";
import { Link } from "react-router-dom";
import { containsSqlInjection } from "../utils/sqlInjection";

export default function Lookup() {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (containsSqlInjection(query)) {
      setError("Search contains invalid characters.");
      return;
    }
    setError("");
    // TODO: fetch results from your backend
    console.log("search for", query);
  };

  return (
    <form className="card" onSubmit={handleSearch}>
      <h1>Lookup</h1>
      <input
        placeholder="Search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">Search</button>
      <Link to="/login">Log out</Link>
    </form>
  );
}
