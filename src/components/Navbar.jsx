import { Search } from "lucide-react";
import { useEffect } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { GlassCard } from "./ui/glass-card";
// Use your existing backend API URL/configuration here
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function Navbar({ searchQuery, setSearchQuery, setSearchResults }) {
  useEffect(() => {
    const q = searchQuery.trim();

    if (!q) {
      setSearchResults({
        folders: [],
        bookmarks: [],
        categories: [],
      });
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        console.log("FETCH STARTED");
        const response = await fetch(
          `${API_URL}/search?q=${encodeURIComponent(q)}`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();
        setSearchResults(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Global search error:", error);
        }
      }
    }, 300);
    console.log("QUERY:", q);
console.log("SETTER:", typeof setSearchResults);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, setSearchResults]);

  return (
    <GlassCard
      blur={18}
      saturation={1.6}
      tint="#F3EEE3"
      opacity={0.12}
      borderOpacity={0.2}
      shine={true}
      radius={50}
      className="sticky bottom-5 z-10 mx-auto my-5 flex w-full items-center justify-center gap-4 sm:w-1/2 p-3"
    >
      <div className="w-full rounded-full p-3">
        <div className="lynk-search overflow-hidden rounded-full p-2">
          <div className="lynk-search-inner w-full rounded-full p-3">
            <InputGroup>
              <InputGroupInput
                placeholder="Search Folders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-none text-sm focus-visible:ring-0"
              />
              <InputGroupAddon>
                <Search size={20} />
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

export default Navbar;
