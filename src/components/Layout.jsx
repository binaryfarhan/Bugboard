import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 font-serif text-xl font-semibold">
      <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground" aria-hidden="true">
        <svg viewBox="0 0 32 32" className="size-4" fill="currentColor">
          <path d="M7 7h18v4H7zM7 14h18v4H7zM7 21h11v4H7z" />
        </svg>
      </span>
      BugBoard
    </Link>
  );
}

const navClass = ({ isActive }) =>
  cn(
    "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
    isActive ? "bg-secondary text-primary" : "text-muted-foreground"
  );

export default function Layout() {
  const { user, isAllowed, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = isAllowed
    ? [
        { to: "/dashboard", label: "Dashboard" },
        { to: "/notes", label: "My Bugs" },
      ]
    : [
        { to: "/", label: "Home", end: true },
        { to: "/login", label: "Sign in" },
        { to: "/register", label: "Register" },
      ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Brand />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
            {isAllowed && (
              <>
                <span className="mx-3 max-w-56 truncate text-sm text-muted-foreground" title={user.email}>
                  {user.email}
                </span>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut /> Sign out
                </Button>
              </>
            )}
          </nav>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>

        {open && (
          <nav className="border-t px-4 pb-4 pt-2 md:hidden" aria-label="Mobile">
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={navClass} onClick={close}>
                  {link.label}
                </NavLink>
              ))}
            </div>
            {isAllowed && (
              <div className="mt-3 flex flex-col gap-2 border-t pt-3">
                <span className="truncate text-sm text-muted-foreground">{user.email}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    close();
                    logout();
                  }}
                >
                  <LogOut /> Sign out
                </Button>
              </div>
            )}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        BugBoard · A bug tracker for verified students at @ac.bd institutions
      </footer>
    </div>
  );
}
