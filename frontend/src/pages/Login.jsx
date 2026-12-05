import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { homePath, useAuth } from "../auth/context";
import { ErrorMessage, Field } from "../components/ui";

// Patrons and librarians are separate tables, and an email is only unique
// within its own table, so the user picks which kind of account to use.
// The password goes to the backend over HTTPS; the backend checks it against
// the salted bcrypt hash. It is never hashed or stored in the browser.
export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("patron");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePath(user)} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const loggedIn = await login(email, password, role);
      navigate(homePath(loggedIn), { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <h1 className="wordmark">The Library</h1>
      <p className="login-sub">Log in to search the catalog and manage your loans.</p>
      <form onSubmit={handleSubmit}>
        <div className="segmented" role="radiogroup" aria-label="Account type">
          {["patron", "librarian"].map((r) => (
            <label key={r} className={role === r ? "selected" : ""}>
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
              {r === "patron" ? "Patron" : "Librarian"}
            </label>
          ))}
        </div>
        <Field label="Email">
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <ErrorMessage error={error} />
        <button type="submit" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
