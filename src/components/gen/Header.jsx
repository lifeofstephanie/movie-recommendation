import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Clapperboard } from "lucide-react";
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
  const { user, logout } = useAuth();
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
      toast.success("Log Out Successful");
      navigate("/signin");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between px-4 py-3.5">
        <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
            <Clapperboard className="h-5 w-5" />
          </span>
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            MovieMate
          </span>
        </NavLink>

        <nav className="hidden md:block">
          <ul className="flex items-center gap-8">
            <li>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/genres" className={navLinkClass}>
                Genres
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

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 font-semibold text-white shadow-sm ring-2 ring-white transition-transform hover:scale-105"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {user.displayName
                  ? user.displayName[0].toUpperCase()
                  : user.email[0].toUpperCase()}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white text-black shadow-xl z-50">
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user.displayName}</p>
                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                  </div>
                  <p
                    className="cursor-pointer px-4 py-2.5 text-sm hover:bg-gray-50"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/profile");
                    }}
                  >
                    Profile
                  </p>
                  <p
                    className="cursor-pointer px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    Logout
                  </p>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/signin">
              <button className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-500">
                Sign In
              </button>
            </NavLink>
          )}
        </div>

        <HamburgerMenu />
      </div>
    </header>
  );
};

export default Header;
