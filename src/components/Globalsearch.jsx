import { Search, Folder, Bookmark, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";


function GlobalSearch({
  searchQuery,
  setSearchQuery,
  searchResults,
}) {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSearchQuery]);

  const q = searchQuery.toLowerCase().trim();

  const filteredFolders = (searchResults?.folders || []).filter((item) =>
    item.name?.toLowerCase().includes(q)
  );

  const filteredBookmarks = (searchResults?.bookmarks || []).filter(
    (item) =>
      item.title?.toLowerCase().includes(q) ||
      item.link?.toLowerCase().includes(q)
  );

  const filteredCategories = (searchResults?.categories || []).filter(
    (item) => item.title?.toLowerCase().includes(q)
  );

  const hasResults =
    filteredFolders.length ||
    filteredBookmarks.length ||
    filteredCategories.length;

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
  };

  return (
    <div
      ref={searchRef}
      className="relative w-full max-w-xl sm:pr-10"
    >
      <div className="">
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
      </div>

      {q && (
        <div className="absolute border-2 border-[#D9541E] top-full left-0 z-50 mt-2 w-full max-h-96 overflow-y-auto rounded-xl bg-background shadow-xl p-2">

          {!hasResults && (
            <p className="p-4 text-sm text-muted-foreground text-center">
              No results found
            </p>
          )}

          {filteredFolders.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                FOLDERS
              </p>

              {filteredFolders.map((folder) => (
                <button
                  key={folder._id}
                  onClick={() => openFolder(folder._id)}
                  className="flex w-full text-black items-center gap-3 rounded-lg p-3 text-sm hover:bg-[#D9541E] text-left"
                >
                  <Folder size={17} />
                  {folder.name}
                </button>
              ))}
            </div>
          )}

          {filteredBookmarks.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                LINKS
              </p>

              {filteredBookmarks.map((bookmark) => (
                <button
                  key={bookmark._id}
                  onClick={() => openBookmark(bookmark.link)}
                  className="flex w-full text-black items-center gap-3 rounded-lg p-3 text-sm hover:bg-[#D9541E] text-left"
                >
                  <Bookmark size={17} />
                  <span className="truncate">{bookmark.title}</span>
                </button>
              ))}
            </div>
          )}

          {filteredCategories.length > 0 && (
            <div>
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                CATEGORIES
              </p>

              {filteredCategories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => openCategory(category._id)}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm hover:bg-accent text-left"
                >
                  <Tag size={17} />
                  {category.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


export default GlobalSearch;