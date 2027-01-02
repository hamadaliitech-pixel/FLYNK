import { Search, Folder, Bookmark, Tag } from "lucide-react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const rankResults = (items, query, field) => {
  const normalized = query.toLowerCase();

  return items
    .filter((item) => item[field]?.toLowerCase().includes(normalized))
    .sort((a, b) => {
      const aValue = a[field].toLowerCase();
      const bValue = b[field].toLowerCase();

      const score = (value) =>
        value === normalized ? 3 : value.startsWith(normalized) ? 2 : 1;

      return score(bValue) - score(aValue);
    });
};

function GlobalSearch({ searchQuery, setSearchQuery }) {
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);
  const [results, setResults] = useState({
    folders: [],
    bookmarks: [],
    categories: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const q = searchQuery.trim();

  // Fetch search results
  useEffect(() => {
    if (!q) {
      setResults({
        folders: [],
        bookmarks: [],
        categories: [],
      });
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(
          `${API_URL}/search?q=${encodeURIComponent(q)}`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Search failed: ${response.status}`);
        }

        const data = await response.json();

        setResults({
          folders: data.folders || [],
          bookmarks: data.bookmarks || [],
          categories: data.categories || [],
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Global search error:", err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  useEffect(() => {
    if (!q) {
      setDropdownPosition(null);
      return;
    }

    const updatePosition = () => {
      if (!searchRef.current) return;

      const rect = searchRef.current.getBoundingClientRect();

      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
      });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [q]);
  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedSearch = searchRef.current?.contains(event.target);

      const clickedDropdown = dropdownRef.current?.contains(event.target);

      if (!clickedSearch && !clickedDropdown) {
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSearchQuery]);

  const filteredFolders = rankResults(results.folders, q, "name");

  const filteredBookmarks = rankResults(results.bookmarks, q, "title");

  const filteredCategories = rankResults(results.categories, q, "title");

  const hasResults =
    filteredFolders.length > 0 ||
    filteredBookmarks.length > 0 ||
    filteredCategories.length > 0;

  const openFolder = (id) => {
    navigate(`/links?folder=${id}`);
    setSearchQuery("");
  };

  const openCategory = (id) => {
    navigate(`/links?category=${id}`);
    setSearchQuery("");
  };

  const openBookmark = (link) => {
    window.open(link, "_blank", "noopener,noreferrer");
    setSearchQuery("");
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-xl sm:pr-10">
      <div className="p-3 rounded-full">
        <InputGroup>
          <InputGroupInput
            placeholder="Search folders, links, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-none text-black text-sm focus:outline-none focus:ring-0"
          />

          <InputGroupAddon>
            <Search size={20} />
          </InputGroupAddon>
        </InputGroup>
      </div>
      {q &&
        dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
              zIndex: 999999,
            }}
            className="max-h-70 overflow-y-auto rounded-xl border-2 border-[#D9541E] bg-[#F3EEE3] shadow-xl p-2"
          >
            {loading && <p className="p-4 text-sm text-center">Searching...</p>}

            {error && !loading && (
              <p className="p-4 text-sm text-center text-red-500">
                Search failed. Please try again.
              </p>
            )}

            {!loading && !error && !hasResults && (
              <p className="p-4 text-sm text-center">No results found</p>
            )}

            {!loading && !error && (
              <>
                {filteredFolders.length > 0 && (
                  <div className="mb-2">
                    <p className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#D9541E]">
                      <span>FOLDERS</span>
                      <span>{filteredFolders.length}</span>
                    </p>

                    {filteredFolders.slice(0, 6).map((folder) => (
                      <button
                        key={folder._id}
                        onClick={() => openFolder(folder._id)}
                        className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-black hover:bg-[#D9541E] text-left"
                      >
                        <Folder size={17} />
                        {folder.name}
                      </button>
                    ))}
                  </div>
                )}

                {filteredBookmarks.length > 0 && (
                  <div className="mb-2">
                   < p className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#D9541E]">
                      <span>LINKS</span>
                      <span>{filteredBookmarks.length}</span>
                    </p>

                    {filteredBookmarks.map((bookmark) => (
                      <button
                        key={bookmark._id}
                        onClick={() => openBookmark(bookmark.link)}
                        className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-black hover:bg-[#D9541E] text-left"
                      >
                        <Bookmark size={17} />
                        <span className="truncate">{bookmark.title}</span>
                      </button>
                    ))}
                  </div>
                )}

                {filteredCategories.length > 0 && (
                  <div>
                    <p className="px-3 py-2 text-xs font-semibold">
                      CATEGORIES
                    </p>

                    {filteredCategories.map((category) => (
                      <button
                        key={category._id}
                        onClick={() => openCategory(category._id)}
                        className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-black hover:bg-[#D9541E] text-left"
                      >
                        <Tag size={17} />
                        {category.title}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default GlobalSearch;
