import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserAvatar, getNameEffectClass } from "./Cosmetics";
import { useTheme } from "../context/ThemeContext";

const LUMIE_LOGO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA1IzsJu_gKsRjbtTlHlwDtZ3n3eE-1GctfyD0_QCU8PQWG2ZW5zq7Ne51n6EC4aj6_R1T-dnLESNbhA_8zOWYKJJ6bwV-4aExxIcQL6KmzdWTj6x35stz9mT783O8mkYlWXJsufKao5kexr07Y0d9Rk_9X_BxELctMJlNk5z9yArNNZggbX4bJl4RbZii1yL0-Vb1iYV5gWJNyCldNuq-Z-W1n9MIWX15m9i5IcIOzfR71AnjXe2nnrA";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(
      search.trim()
        ? `/library?search=${encodeURIComponent(search.trim())}`
        : "/library",
    );
  };

  const navLinkClass = (path) =>
    location.pathname === path
      ? "text-primary border-b-2 border-primary font-bold pb-1 transition-colors duration-200"
      : "text-on-surface-variant font-medium hover:text-secondary transition-colors duration-200";

  return (
    <header className="glass-panel border-x-0 border-t-0 text-primary top-0 sticky z-50">
      <div className="flex justify-between items-center w-full px-6 py-4 max-w-container-max mx-auto">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-headline-md text-headline-md font-bold text-primary tracking-tight"
          >
            <img
              alt="Lumie Logo"
              className="w-8 h-8 object-contain"
              src={LUMIE_LOGO}
            />
            <span>Lumie</span>
          </Link>
          <nav className="hidden md:flex gap-5">
            <Link to="/" className={navLinkClass("/")}>
              Home
            </Link>
            <Link to="/library" className={navLinkClass("/library")}>
              Thư viện
            </Link>
            <Link to="/bookshelf" className={navLinkClass("/bookshelf")}>
              Tủ sách
            </Link>
            <Link to="/studio" className={navLinkClass("/studio")}>
              Đăng truyện
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <form onSubmit={handleSearch} className="relative hidden sm:block">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-low text-body-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-on-surface"
              placeholder="Tìm truyện..."
              type="text"
            />
          </form>

          <button
            type="button"
            onClick={toggleTheme}
            title={
              theme === "dark"
                ? "Chuyển sang giao diện Sáng"
                : "Chuyển sang giao diện Tối"
            }
            className="p-2 rounded-lg border border-outline-variant/50 bg-surface-container/60 text-primary hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">
              {theme === "dark" ? "light_mode" : "dark_mode"}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/studio"
                className="bg-primary/15 text-primary border border-primary/40 px-3 py-1.5 rounded-lg font-ui-small hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[18px]">
                  edit_square
                </span>
                <span className="hidden sm:inline">Studio</span>
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2.5 hover:opacity-90 transition-opacity px-1.5"
                title="Trang cá nhân"
              >
                <UserAvatar user={user} size="sm" />
                <span
                  className={`text-ui-small font-medium hidden md:inline ${
                    getNameEffectClass(user.name_effect) || "text-on-surface"
                  }`}
                >
                  {user.display_name || user.username}
                </span>
              </Link>
              <button
                onClick={logout}
                className="font-ui-small text-error hover:underline"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="font-ui-medium text-ui-medium text-on-surface-variant hover:text-secondary transition-colors duration-200"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                className="bg-primary text-on-primary px-4 py-1.5 rounded-lg font-ui-medium text-ui-medium hover:bg-primary/90 transition-colors shadow-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
