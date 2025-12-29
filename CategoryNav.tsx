import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

const categories = [
  { id: 1, name: "Electronics", slug: "electronics" },
  { id: 2, name: "Vehicles", slug: "vehicles" },
  { id: 3, name: "Property", slug: "property" },
  { id: 4, name: "Fashion", slug: "fashion" },
  { id: 5, name: "Furniture", slug: "furniture" },
  { id: 6, name: "Jobs", slug: "jobs" },
  { id: 7, name: "Services", slug: "services" },
  { id: 8, name: "Pets", slug: "pets" },
  { id: 15, name: "Health & Beauty", slug: "health-beauty" },
  { id: 16, name: "Shoes", slug: "shoes" },
  { id: 17, name: "Watches", slug: "watches" },
  { id: 18, name: "Home & Appliances", slug: "home-appliances" }
];

export default function CategoryNav() {
  const [location, setLocation] = useLocation();
  
  const currentCategory = useMemo(() => {
    if (location === "/") return null;
    const match = location.match(/^\/category\/([^/]+)/);
    return match ? match[1] : null;
  }, [location]);

  const handleCategoryClick = (slug: string | null) => {
    if (slug === null) {
      setLocation("/");
    } else {
      setLocation(`/category/${slug}`);
    }
  };

  return (
    <ScrollArea className="w-full rounded-md border">
      <div className="flex w-max space-x-2 p-2 md:space-x-4 md:p-4">
        <Button
          variant={!currentCategory ? "default" : "ghost"}
          size="sm"
          onClick={() => handleCategoryClick(null)}
          className="shrink-0 text-sm md:text-base"
        >
          All
        </Button>
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={currentCategory === category.slug ? "default" : "ghost"}
            size="sm"
            onClick={() => handleCategoryClick(category.slug)}
            className="shrink-0 text-sm md:text-base"
          >
            {category.name}
          </Button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" className="h-2" />
    </ScrollArea>
  );
}
