import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { homePath, useAuth } from "../auth/context";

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
  const isStaff = user.role === "librarian";
  const links = isStaff ? LIBRARIAN_LINKS : PATRON_LINKS;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to={homePath(user)} className="wordmark">
            The Library
            {isStaff && <small>Staff desk</small>}
          </Link>
          <nav>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/account"}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="who">
            <span>
              {user.first_name} {user.last_name}
            </span>
            <button type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
