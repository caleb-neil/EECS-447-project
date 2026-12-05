import { createContext, useContext } from "react";

// Value: { user, loading, login, logout, updateUser }
// user: { role: "patron" | "librarian", id, first_name, last_name, email,
//         librarian_role?: "librarian" | "administrator" } or null.
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Where each role lands after logging in.
export const homePath = (user) => (user?.role === "librarian" ? "/admin/items" : "/catalog");

export const isAdministrator = (user) => user?.role === "librarian" && user.librarian_role === "administrator";
