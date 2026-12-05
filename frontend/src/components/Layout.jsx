import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/context";

const PATRON_LINKS = [
  { to: "/catalog", label: "Catalog" },
  { to: "/account", label: "My account" },
];

const LIBRARIAN_LINKS = [
  { to: "/admin/items", label: "Items" },
  { to: "/admin/circulation", label: "Circulation" },
  { to: "/admin/patrons", label: "Patrons" },
  { to: "/admin/librarians", label: "Librarians" },
  { to: "/admin/reports", label: "Reports" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user.role === "librarian" ? LIBRARIAN_LINKS : PATRON_LINKS;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <header className="topbar">
        <span className="brand">Library{user.role === "librarian" ? " · Staff" : ""}</span>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/account"}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <span className="who">
          {user.first_name} {user.last_name}
          <button type="button" className="link-button" onClick={handleLogout}>
            Log out
          </button>
        </span>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
