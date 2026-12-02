import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Clapperboard } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/AuthContext";
import HamburgerMenu from "./hamburger";

const navLinkClass = ({ isActive }) =>
  `relative text-sm font-medium transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-[2px] after:rounded-full after:bg-blue-600 after:transition-all ${
    isActive
      ? "text-blue-600 after:w-full"
      : "text-gray-600 hover:text-gray-900 after:w-0 hover:after:w-full"
  }`;

const Header = () => {
  const { user, logout, profileImage } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setDropdownOpen(false);
      toast.success("Log Out Successful");
      navigate("/signin");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-[color:var(--surface)] backdrop-blur-md">
      <div className="page-width flex items-center justify-between gap-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--ink)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--ink)] text-white">
            <Clapperboard className="h-5 w-5" />
          </span>
          <span>
            MovieMate
          </span>
        </NavLink>

        <nav className="hidden md:block">
          <ul className="flex items-center gap-5 lg:gap-8">
            <li>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/browse" className={navLinkClass}>
                Browse
              </NavLink>
            </li>
            <li>
              <NavLink to="/upcoming" className={navLinkClass}>
                Upcoming
              </NavLink>
            </li>
            <li>
              <NavLink to="/recommendations" className={navLinkClass}>
                For You
              </NavLink>
            </li>
            <li>
              <NavLink to="/watchlist" className={navLinkClass}>
                Watchlist
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative flex items-center gap-1" ref={dropdownRef}>
              <NavLink
                to="/profile"
                aria-label="Open profile"
                onClick={() => setDropdownOpen(false)}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[var(--ink)] font-semibold text-white ring-1 ring-[var(--border-color)] transition-transform hover:scale-105"
              >
                {profileImage ? (
                  <img src={profileImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  (user.displayName || user.email || "U").charAt(0).toUpperCase()
                )}
              </NavLink>
              <button
                type="button"
                aria-label="Account options"
                aria-expanded={dropdownOpen}
                aria-controls="desktop-account-options"
                className="hidden h-9 w-7 place-items-center rounded-md text-slate-600 hover:bg-slate-100 md:grid"
                onClick={() => setDropdownOpen((open) => !open)}
              >
                <ChevronDown aria-hidden="true" className="h-4 w-4" />
              </button>
              {dropdownOpen && (
                <div id="desktop-account-options" className="surface absolute right-0 top-full z-50 mt-2 hidden w-48 overflow-hidden shadow-xl md:block">
                  <div className="border-b border-[var(--border-color)] px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user.displayName}</p>
                    <p className="truncate text-xs text-slate-600">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    className="w-full px-4 py-2.5 text-left text-sm text-red-700 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/signin" className="primary-action hidden md:inline-flex">
              Sign In
            </NavLink>
          )}
          <HamburgerMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
