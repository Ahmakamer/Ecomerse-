import { useLocation } from "wouter";
import { useUser } from "@/hooks/use-user";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export default function MainNav() {
  const { user, logout } = useUser();
  const [location, setLocation] = useLocation();

  const navItems = (
    <>
      {user ? (
        <>
          <Button onClick={() => setLocation("/create")}>Post Ad</Button>
          <Button variant="ghost" onClick={() => setLocation("/messages")}>
            Messages
          </Button>
          {user?.isAdmin && (
            <Button 
              variant={location === "/admin" ? "default" : "outline"}
              onClick={() => setLocation("/admin")}
              className="gap-2"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Dashboard
            </Button>
          )}
          <Avatar
            className="cursor-pointer"
            onClick={() => setLocation("/profile")}
          >
            <AvatarFallback>
              {user.username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Button variant="ghost" onClick={logout}>
            Logout
          </Button>
        </>
      ) : (
        <>
          <Button variant="ghost" onClick={() => setLocation("/login")}>
            Login
          </Button>
          <Button onClick={() => setLocation("/register")}>
            Register
          </Button>
        </>
      )}
    </>
  );

  return (
    <header className="border-b sticky top-0 bg-background z-50">
      <div className="container mx-auto px-4 py-4">
        <NavigationMenu>
          <NavigationMenuList className="flex items-center justify-between w-full">
            <NavigationMenuItem>
              <NavigationMenuLink
                className="cursor-pointer"
                onClick={() => setLocation("/")}
              >
                <Logo />
              </NavigationMenuLink>
            </NavigationMenuItem>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-4">
              {navItems}
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden flex items-center gap-2">
              {!user && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation("/login")}
                  >
                    Login
                  </Button>
                  <Button size="sm" onClick={() => setLocation("/register")}>
                    Register
                  </Button>
                </>
              )}
            </div>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </header>
  );
}
