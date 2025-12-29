import { useLocation } from "wouter";
import { useUser } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Home, Bookmark, Plus, MessageSquare, User, LayoutDashboard } from "lucide-react";
import useSWR from "swr";

export default function MobileNav() {
  const [location, setLocation] = useLocation();
  const { user } = useUser();
  const { data: unreadCount } = useSWR<number>(
    user ? '/api/messages/unread' : null,
    {
      refreshInterval: 5000 // Poll every 5 seconds
    }
  );

  const isActive = (path: string) => location === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t py-2 px-4 z-50">
      <nav className="flex justify-between items-center">
        <Button
          variant="ghost"
          size="sm"
          className="flex flex-col items-center gap-1"
          onClick={() => setLocation("/")}
        >
          <Home className={`h-5 w-5 ${isActive("/") ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-xs">Home</span>
        </Button>

        {user?.isAdmin ? (
          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center gap-1"
            onClick={() => setLocation("/admin")}
          >
            <LayoutDashboard className={`h-5 w-5 ${isActive("/admin") ? "text-primary" : "text-muted-foreground"}`} />
            <span className="text-xs">Admin</span>
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center gap-1"
            onClick={() => user ? setLocation("/saved") : setLocation("/login")}
          >
            <Bookmark className={`h-5 w-5 ${isActive("/saved") ? "text-primary" : "text-muted-foreground"}`} />
            <span className="text-xs">Saved</span>
          </Button>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="flex flex-col items-center gap-1"
          onClick={() => user ? setLocation("/create") : setLocation("/login")}
        >
          <Plus className={`h-5 w-5 ${isActive("/create") ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-xs">Sell</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="flex flex-col items-center gap-1"
          onClick={() => user ? setLocation("/messages") : setLocation("/login")}
        >
          <div className="relative">
            <MessageSquare className={`h-5 w-5 ${isActive("/messages") ? "text-primary" : "text-muted-foreground"}`} />
            {unreadCount && unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </div>
          <span className="text-xs">Messages</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="flex flex-col items-center gap-1"
          onClick={() => user ? setLocation("/profile") : setLocation("/login")}
        >
          <User className={`h-5 w-5 ${isActive("/profile") ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-xs">Profile</span>
        </Button>
      </nav>
    </div>
  );
}
