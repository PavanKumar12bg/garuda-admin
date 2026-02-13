import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, User, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const Navbar = () => {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gold-gradient flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg gold-text">Garuda Reviews</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/my-panel")} className="text-foreground">
                <User className="w-4 h-4 mr-1" /> My Panel
              </Button>
              {isAdmin && (
                <Button variant="ghost" size="sm" onClick={() => navigate("/admin/dashboard")} className="text-primary">
                  <Shield className="w-4 h-4 mr-1" /> Admin
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-1" /> Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/user/login")}>
                Sign In
              </Button>
              <Button size="sm" onClick={() => navigate("/user/login")} className="gold-gradient text-primary-foreground font-semibold">
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl p-4 space-y-2 animate-fade-in">
          {user ? (
            <>
              <Button variant="ghost" className="w-full justify-start" onClick={() => { navigate("/my-panel"); setMobileOpen(false); }}>
                <User className="w-4 h-4 mr-2" /> My Panel
              </Button>
              {isAdmin && (
                <Button variant="ghost" className="w-full justify-start text-primary" onClick={() => { navigate("/admin/dashboard"); setMobileOpen(false); }}>
                  <Shield className="w-4 h-4 mr-2" /> Admin Dashboard
                </Button>
              )}
              <Button variant="outline" className="w-full" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" className="w-full" onClick={() => { navigate("/user/login"); setMobileOpen(false); }}>
                Sign In
              </Button>
              <Button className="w-full gold-gradient text-primary-foreground font-semibold" onClick={() => { navigate("/user/login"); setMobileOpen(false); }}>
                Get Started
              </Button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
