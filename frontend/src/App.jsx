import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "./auth/AuthProvider";
import RequireRole from "./auth/RequireRole";
import { homePath, useAuth } from "./auth/context";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Account from "./pages/patron/Account";
import Catalog from "./pages/patron/Catalog";
import ItemDetail from "./pages/patron/ItemDetail";
import Profile from "./pages/patron/Profile";
import Circulation from "./pages/admin/Circulation";
import ItemForm from "./pages/admin/ItemForm";
import Items from "./pages/admin/Items";
import Librarians from "./pages/admin/Librarians";
import PatronDetail from "./pages/admin/PatronDetail";
import Patrons from "./pages/admin/Patrons";
import Reports from "./pages/admin/Reports";
import "./App.css";

// Sends "/" and unknown paths to the right home page (or to login).
function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? homePath(user) : "/login"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Member (patron) view */}
          <Route
            element={
              <RequireRole role="patron">
                <Layout />
              </RequireRole>
            }
          >
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/catalog/:id" element={<ItemDetail />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/profile" element={<Profile />} />
          </Route>

          {/* Administration (librarian) view */}
          <Route
            element={
              <RequireRole role="librarian">
                <Layout />
              </RequireRole>
            }
          >
            <Route path="/admin" element={<Navigate to="/admin/items" replace />} />
            <Route path="/admin/items" element={<Items />} />
            <Route path="/admin/items/new" element={<ItemForm />} />
            <Route path="/admin/items/:id" element={<ItemForm />} />
            <Route path="/admin/circulation" element={<Circulation />} />
            <Route path="/admin/patrons" element={<Patrons />} />
            <Route path="/admin/patrons/:id" element={<PatronDetail />} />
            <Route path="/admin/librarians" element={<Librarians />} />
            <Route path="/admin/reports" element={<Reports />} />
          </Route>

          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
