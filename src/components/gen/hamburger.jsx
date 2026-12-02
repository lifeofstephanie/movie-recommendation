import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/AuthContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse" },
  { to: "/upcoming", label: "Upcoming" },
  { to: "/recommendations", label: "For You" },
  { to: "/watchlist", label: "Watchlist" },
];

export default function HamburgerMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      handleLinkClick();
      toast.success("Log Out Successful");
      navigate("/signin");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-slate-800"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
      </button>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-[var(--border-color)] bg-[var(--surface)] px-5 py-3 shadow-lg"
      >
        <ul>
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2.5 text-sm font-semibold ${isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-700 hover:bg-slate-100"}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-4 border-t border-slate-200 px-3 py-3 text-sm font-semibold">
          {user ? (
            <>
              <NavLink to="/profile" onClick={handleLinkClick} className="text-slate-800">
                Profile
              </NavLink>
              <button type="button" onClick={handleLogout} className="text-red-700">
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/signin" onClick={handleLinkClick} className="text-blue-700">
              Sign In
            </NavLink>
          )}
        </div>
      </nav>
    </div>
  );
}
