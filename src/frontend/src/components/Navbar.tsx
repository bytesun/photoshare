import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Camera,
  FolderOpen,
  LogIn,
  LogOut,
  Menu,
  Upload,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useGetCallerUserProfile } from "../hooks/useQueries";

export default function Navbar() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: profile } = useGetCallerUserProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const displayName =
    profile?.displayName ||
    `${identity?.getPrincipal().toString().slice(0, 10)}...`;
  const avatarInitial = profile?.displayName?.[0]?.toUpperCase() || "?";

  const handleLogout = async () => {
    await clear();
    qc.clear();
    navigate({ to: "/" });
  };

  const handleLogin = async () => {
    try {
      await login();
    } catch (err: unknown) {
      if (
        err instanceof Error &&
        err.message === "User is already authenticated"
      ) {
        await clear();
        setTimeout(() => login(), 300);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          data-ocid="nav.link"
        >
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Camera className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold text-foreground tracking-tight">
            Photo<span className="text-primary">Share</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            data-ocid="feed.link"
          >
            Feed
          </Link>
          <Link
            to="/albums"
            className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            data-ocid="albums.link"
          >
            Albums
          </Link>
          {isAuthenticated && (
            <Link
              to="/upload"
              className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              data-ocid="upload.link"
            >
              Upload
            </Link>
          )}
        </nav>

        {/* Auth */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  data-ocid="user.button"
                >
                  <Avatar className="w-8 h-8 border-2 border-primary/40">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                      {avatarInitial}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-foreground max-w-[120px] truncate">
                    {displayName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() =>
                    navigate({
                      to: "/profile/$principal",
                      params: { principal: identity.getPrincipal().toString() },
                    })
                  }
                  data-ocid="profile.link"
                >
                  <User className="w-4 h-4 mr-2" /> My Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive"
                  data-ocid="logout.button"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="login.button"
            >
              <LogIn className="w-4 h-4 mr-2" />
              {isLoggingIn ? "Signing in..." : "Sign In"}
            </Button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden p-2 text-foreground"
          onClick={() => setMobileOpen((v) => !v)}
          data-ocid="nav.toggle"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-border bg-background overflow-hidden"
          >
            <div className="container mx-auto px-4 py-3 flex flex-col gap-1">
              <Link
                to="/"
                className="px-3 py-2 rounded-md text-sm font-medium hover:bg-secondary"
                onClick={() => setMobileOpen(false)}
                data-ocid="mobile.feed.link"
              >
                Feed
              </Link>
              <Link
                to="/albums"
                className="px-3 py-2 rounded-md text-sm font-medium hover:bg-secondary"
                onClick={() => setMobileOpen(false)}
                data-ocid="mobile.albums.link"
              >
                <FolderOpen className="w-4 h-4 inline mr-2" />
                Albums
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/upload"
                    className="px-3 py-2 rounded-md text-sm font-medium hover:bg-secondary"
                    onClick={() => setMobileOpen(false)}
                    data-ocid="mobile.upload.link"
                  >
                    <Upload className="w-4 h-4 inline mr-2" />
                    Upload
                  </Link>
                  <button
                    type="button"
                    className="text-left px-3 py-2 rounded-md text-sm font-medium hover:bg-secondary"
                    onClick={() => {
                      navigate({
                        to: "/profile/$principal",
                        params: {
                          principal: identity!.getPrincipal().toString(),
                        },
                      });
                      setMobileOpen(false);
                    }}
                    data-ocid="mobile.profile.link"
                  >
                    <User className="w-4 h-4 inline mr-2" />
                    My Profile
                  </button>
                  <button
                    type="button"
                    className="text-left px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-secondary"
                    onClick={handleLogout}
                    data-ocid="mobile.logout.button"
                  >
                    <LogOut className="w-4 h-4 inline mr-2" />
                    Logout
                  </button>
                </>
              )}
              {!isAuthenticated && (
                <Button
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  size="sm"
                  className="mt-1 bg-primary text-primary-foreground"
                  data-ocid="mobile.login.button"
                >
                  {isLoggingIn ? "Signing in..." : "Sign In"}
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
