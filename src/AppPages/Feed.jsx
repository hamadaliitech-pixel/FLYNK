import { useState, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useOutletContext } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
// Update imports
import {
  getCategories,
  createCategory,
  deleteCategory,
  renameCategory,
} from "../api/categories";

import {
  getBookmarks,
  createBookmark,
  deleteBookmark,
  renameBookmark,
  updateBookmark,
} from "../api/bookmarks";
import { getFolders, createFolder, deleteFolder } from "../api/folders";
// Reusable Components
import InstantLinkBar from "../components/InstantLinkBar";
import FolderCard from "../components/FolderCard";
import LinkCard from "../components/LinkCard";
import CreateFolderModal from "../components/CreateFolderModal";
import AddLinkModal from "../components/AddLinkModal";
import CategorySelectModal from "../components/CategorySelectModal";
import { Button } from "@/components/ui/button";
function Feed() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDelete, setShowDelete] = useState(null);
  // Data states
  const queryClient = useQueryClient();
  const userId = user?._id || user?.id;
  // Bookmarks cache
  const { data: bookmarks = [], isLoading: bookmarksLoading } = useQuery({
    queryKey: ["bookmarks", userId],
    queryFn: async () => {
      const res = await getBookmarks();
      return res.bookmarks || [];
    },
    enabled: !!userId,
  });
  // Folders cache
  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ["folders", userId],
    queryFn: async () => {
      const res = await getFolders();
      return res.folders || [];
    },
    enabled: !!userId,
  });
  const loading = bookmarksLoading || foldersLoading;
  const { categories, setCategories } = useOutletContext();
  const [error, setError] = useState("");
  const location = useLocation();
  const isAllLinksPage = location.pathname === "/links";
  // activeFolderId: null means "Home page" view; folder ID means "Set lynk." (folder view)
  const [activeFolderId, setActiveFolderId] = useState(null);
  // Currently active folder object (if in "Set lynk." view)
  const activeFolder = useMemo(() => {
    if (!activeFolderId) return null;
    return folders.find((f) => f._id === activeFolderId) || null;
  }, [folders, activeFolderId]);
  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  // Modal Dialogs
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isAddLinkModalOpen, setIsAddLinkModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  // Drag and Drop state
  const [draggedBookmarkId, setDraggedBookmarkId] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null); // { type: 'folder' | 'category', id: string }
  const [searchParams] = useSearchParams();
  const selectedCategoryFromUrl = searchParams.get("category");
  const selectedFolderId = searchParams.get("folder");
  const AuctiveFolder = folders.find((fld) => fld._id === selectedFolderId);

  // Human-readable label for the active category filter
  const selectedCategoryTitle = useMemo(() => {
    if (selectedCategory === "ALL") return "All";
    if (selectedCategory === "UNCATEGORIZED") return "All Lynk";
    const found = categories.find((c) => c._id === selectedCategory);
    return found ? found.title : "All";
  }, [selectedCategory, categories]);

  // Folders filtered by search on Home page
  const filteredFolders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    if (!q) return folders;

    return folders.filter((f) => f.name?.toLowerCase().includes(q));
  }, [folders, searchQuery]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    if (!q) return categories;

    return categories.filter((cat) => cat.title?.toLowerCase().includes(q));
  }, [categories, searchQuery]);
  // Links for the active folder, filtered by search + category

  const displayedBookmarks = useMemo(() => {
    const categoryToFilter = selectedCategoryFromUrl || selectedCategory;
    return bookmarks.filter((bm) => {
      // Filter by selected folder on All Links page
      if (isAllLinksPage && selectedFolderId) {
        const folderId =
          typeof bm.folder === "object" && bm.folder !== null
            ? bm.folder._id
            : bm.folder;

        if (folderId !== selectedFolderId) return false;
      }

      // Category filtering

      if (categoryToFilter) {
        const catId =
          typeof bm.category === "object" && bm.category !== null
            ? bm.category._id
            : bm.category;

        if (categoryToFilter === "UNCATEGORIZED") {
          if (catId) return false;
        } else if (categoryToFilter !== "ALL" && catId !== categoryToFilter) {
          return false;
        }
      }

      return true;
    });
  }, [
    bookmarks,
    isAllLinksPage,
    selectedFolderId,
    selectedCategory,
    selectedCategoryFromUrl, // Add this
  ]);

  // Instant Link save (from Home page)
  const handleInstantLinkSave = async (payload) => {
    setActionLoading(true);
    setError("");

    try {
      await createBookmark(payload);

      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", userId],
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save instant link");
    } finally {
      setActionLoading(false);
    }
  };

  // Add Link inside folder (from Set lynk. view)
  const handleAddLinkInFolder = async (payload) => {
    setActionLoading(true);
    setError("");

    try {
      await createBookmark(payload);

      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", userId],
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add link");
    } finally {
      setActionLoading(false);
    }
  };

  // Create Folder
  const handleCreateFolder = async (name) => {
    setActionLoading(true);
    setError("");

    try {
      await createFolder(name);

      await queryClient.refetchQueries({
        queryKey: ["folders", userId],
        exact: true,
        type: "active",
      });

      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create folder");
      return false;
    } finally {
      setActionLoading(false);
    }
  };
  // Delete Folder
  const handleDeleteFolder = async (id) => {
    if (!window.confirm("Are you sure you want to delete this folder?")) {
      return;
    }

    try {
      await deleteFolder(id);

      if (activeFolderId === id) {
        setActiveFolderId(null);
      }

      // Immediately remove deleted folder from UI
      queryClient.setQueryData(["folders", userId], (old = []) =>
        old.filter((folder) => folder._id !== id),
      );

      // Refresh affected server data in background
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["folders", userId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["bookmarks", userId],
        }),
      ]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete folder");
    }
  };
  //Show updated folders right up
  const sortedFolders = [...folders].sort((a, b) => {
  const getLatestActivity = (folder) => {
    const dates = [
      new Date(folder.createdAt).getTime(),
      new Date(folder.updatedAt).getTime(),
      ...(folder.bookmarks || []).flatMap((bookmark) => [
        new Date(bookmark.createdAt).getTime(),
        new Date(bookmark.updatedAt).getTime(),
      ]),
    ];

    return Math.max(...dates.filter(Number.isFinite));
  };

  return getLatestActivity(b) - getLatestActivity(a);
});

  const handleCreateCategory = async (title) => {
    try {
      const res = await createCategory(title);

      setCategories((prev) => [
        res.category,
        ...prev.filter((cat) => cat._id !== res.category._id),
      ]);

      return res.category;
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to create category";

      setError(message);
      return null;
    }
  };

  // Rename Category
  const handleRenameCategory = async (id, title) => {
    try {
      const res = await renameCategory(id, title);

      setCategories((prev) =>
        prev.map((cat) => (cat._id === id ? res.category : cat)),
      );

      return res.category;
    } catch (error) {
      console.error("Rename category:", error);
      return null;
    }
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId || "ALL");
  };

  // Delete Category
  const handleDeleteCategory = async (id) => {
    if (
      !window.confirm("Delete this category? Links will remain in All Lynk.")
    ) {
      return;
    }

    try {
      await deleteCategory(id);

      // Immediately update category state
      setCategories((prev) => prev.filter((cat) => cat._id !== id));

      // Reset selected filter if deleted
      if (selectedCategory === id) {
        setSelectedCategory("ALL");
      }

      // Remove the deleted category reference from bookmark cache
      queryClient.setQueryData(["bookmarks", userId], (old = []) =>
        old.map((bookmark) => {
          const categoryId =
            typeof bookmark.category === "object" && bookmark.category !== null
              ? bookmark.category._id
              : bookmark.category;

          return categoryId === id ? { ...bookmark, category: null } : bookmark;
        }),
      );

      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", userId],
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category");
    }
  };

  // Delete Bookmark
  const handleDeleteBookmark = async (id) => {
    try {
      await deleteBookmark(id);

      // Immediately remove from cache
      queryClient.setQueryData(["bookmarks", userId], (old = []) =>
        old.filter((b) => b._id !== id),
      );

      // Refresh folder counts
      await queryClient.invalidateQueries({
        queryKey: ["folders", userId],
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete bookmark");
      throw err;
    }
  };

  // Rename Bookmark
  const handleRenameBookmark = async (id, newTitle) => {
    try {
      const res = await renameBookmark(id, newTitle);

      queryClient.setQueryData(["bookmarks", userId], (old = []) =>
        old.map((b) =>
          b._id === id ? { ...b, title: res.bookmark.title } : b,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to rename bookmark");
      throw err;
    }
  };
  //Sort Bookmarks by latest activity (createdAt or updatedAt)
 const sortedBookmarks = [...displayedBookmarks].sort((a, b) => {
  // Pinned bookmarks always come first
  if (a.isPinned !== b.isPinned) {
    return a.isPinned ? -1 : 1;
  }

  // Within each group, sort by latest activity
  const getLatestActivity = (bookmark) =>
    Math.max(
      new Date(bookmark.createdAt || 0).getTime(),
      new Date(bookmark.updatedAt || 0).getTime()
    );

  return getLatestActivity(b) - getLatestActivity(a);
});

  // Drag and Drop handlers
  const handleDragStart = (e, bookmarkId) => {
    e.dataTransfer.setData("text/plain", bookmarkId);
    e.dataTransfer.effectAllowed = "move";
    setDraggedBookmarkId(bookmarkId);
  };

  const handleDragEnd = () => {
    setDraggedBookmarkId(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (e, type, id) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverTarget?.type !== type || dragOverTarget?.id !== id) {
      setDragOverTarget({ type, id });
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
  };

  const handleDropOnFolder = async (e, folderId) => {
    e.preventDefault();

    const bmId = e.dataTransfer.getData("text/plain") || draggedBookmarkId;

    setDraggedBookmarkId(null);
    setDragOverTarget(null);

    if (!bmId) return;

    // Optimistic update
    queryClient.setQueryData(["bookmarks", userId], (prev = []) =>
      prev.map((b) => (b._id === bmId ? { ...b, folder: folderId } : b)),
    );

    try {
      await updateBookmark(bmId, { folder: folderId });

      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", userId],
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to move bookmark to folder",
      );

      // Restore actual server data
      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", userId],
      });
    }
  };
  const handleUpdateBookmarkCategory = async (id, categoryId) => {
    try {
      await updateBookmark(id, {
        category: categoryId || null,
      });

      const selectedCategory =
        categories.find((cat) => cat._id === categoryId) || null;

      queryClient.setQueryData(["bookmarks", userId], (old = []) =>
        old.map((b) =>
          b._id === id ? { ...b, category: selectedCategory } : b,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update category");
      throw err;
    }
  };

  const handleTogglePin = async (id, isPinned) => {
    try {
      await updateBookmark(id, { isPinned });

      queryClient.setQueryData(["bookmarks", userId], (old = []) =>
        old
          .map((b) => (b._id === id ? { ...b, isPinned } : b))
          .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update pin");
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-white flex flex-col pb-24 sm:pb-0">
      {/* Top Navbar */}

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        {/* Error notification */}
        {error && (
          <div className="rounded-xl bg-red-950/70 border border-red-500/50 p-4 text-sm text-red-300 flex justify-between items-center animate-fadeIn">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="text-xs text-red-200 hover:text-white underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 1: HOME PAGE VIEW (When activeFolderId === null) */}
        {/* ======================================================== */}

        {isAllLinksPage ? (
          /* ALL LINKS PAGE */

          <div className="space-y-6 animate-fadeIn">
            <InstantLinkBar
              onSave={handleInstantLinkSave}
              loading={actionLoading}
            />
            <div>
              {selectedFolderId && (
                <button
                  onClick={() => navigate("/")}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-black transition"
                >
                  <ArrowLeft size={18} />
                  Back to Folders
                </button>
              )}
              <h2 className="text-2xl font-bowlby text-[#111111]">
                {selectedFolderId ? AuctiveFolder?.name : "All Links"}
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                Manage and explore all your saved links
              </p>
            </div>

            {/* Category Filter Bar */}
            <div className="flex  items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <button
                onClick={() => setSelectedCategory("ALL")}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
                  selectedCategory === "ALL"
                    ? "bg-[#D9541E] text-[#F3EEE3]"
                    : "bg-white text-gray-500 border border-gray-200"
                }`}
              >
                All
              </button>

              {filteredCategories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
                    selectedCategory === cat._id
                      ? "bg-[#D9541E] text-[#F3EEE3]"
                      : "bg-white text-gray-500 border border-gray-200"
                  }`}
                >
                  {cat.title}
                </button>
              ))}

              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="shrink-0 w-9 h-9 rounded-full bg-[##D9541E] text-black font-bold"
                title="Manage categories"
              >
                +
              </button>
            </div>

            {/* Links */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#111111]">
                  {selectedCategoryTitle} Lynks
                </h3>

                <span
                  className="inline-flex items-center justify-center min-w-8 h-8 px-3
    rounded-full bg-[#D9541E]/10 border border-[#D9541E]/20
    text-[#D9541E] text-sm font-semibold tabular-nums"
                >
                  {displayedBookmarks.length}
                </span>
              </div>

              {loading ? (
                <div className="p-12 text-center text-gray-400">
                  Loading links...
                </div>
              ) : displayedBookmarks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-400">
                  No links found.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortedBookmarks.map((bm) => {
                    const categoryName =
                      typeof bm.category === "object" && bm.category !== null
                        ? bm.category.title
                        : categories.find((c) => c._id === bm.category)?.title;

                    const folderName =
                      typeof bm.folder === "object" && bm.folder !== null
                        ? bm.folder.name
                        : folders.find((f) => f._id === bm.folder)?.name;

                    return (
                      <LinkCard
                        key={bm._id}
                        bookmark={bm}
                        categoryName={categoryName}
                        folderName={folderName}
                        categories={categories}
                        onUpdateCategory={handleUpdateBookmarkCategory}
                        onDelete={handleDeleteBookmark}
                        onRename={handleRenameBookmark}
                        isDraggable={true}
                        isDragged={draggedBookmarkId === bm._id}
                        onDragStart={(e) => handleDragStart(e, bm._id)}
                        onDragEnd={handleDragEnd}
                        onTogglePin={handleTogglePin}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : !activeFolderId ? (
          /* HOME / FOLDERS PAGE */
          <div className="space-y-8 animate-fadeIn">
            <InstantLinkBar
              onSave={handleInstantLinkSave}
              loading={actionLoading}
            />

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl text-[#111111] tracking-wide font-bowlby">
                    Folders
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Click a folder to view and manage its links
                  </p>
                </div>

                <div className="relative flex items-center gap-3">
                  {isFolderModalOpen && (
                    <div
                      className="
        absolute z-50
        top-full right-0 mt-3
        w-[min(20rem,calc(100vw-2rem))]
        sm:top-1/2 sm:right-full sm:mt-0 sm:mr-3
        sm:-translate-y-1/2
        animate-in fade-in zoom-in-95 duration-200
      "
                    >
                      <CreateFolderModal
                        isOpen={isFolderModalOpen}
                        onClose={() => setIsFolderModalOpen(false)}
                        onCreate={handleCreateFolder}
                        loading={actionLoading}
                      />
                    </div>
                  )}

                  <Button
                    size="sm"
                    onClick={() => setIsFolderModalOpen((prev) => !prev)}
                    className="rounded-xl font-bold"
                  >
                    Create Folder +
                  </Button>
                </div>
              </div>

              {loading ? (
                <div className="p-12 text-center text-gray-400">
                  Loading your folders...
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {sortedFolders.map((fld) => {
                    const count = bookmarks.filter((b) => {
                      const fId =
                        typeof b.folder === "object" && b.folder !== null
                          ? b.folder._id
                          : b.folder;

                      return fId === fld._id;
                    }).length;

                    const isDropTarget =
                      dragOverTarget?.type === "folder" &&
                      dragOverTarget?.id === fld._id;

                    return (
                      <FolderCard
                        key={fld._id}
                        folder={fld}
                        linkCount={count}
                        showDelete={showDelete}
                        setShowDelete={setShowDelete}
                        onClick={() => {
                          setSelectedCategory("ALL");
                          navigate(`/links?folder=${fld._id}`);
                        }}
                        onDelete={handleDeleteFolder}
                        isDropTarget={isDropTarget}
                        onDragOver={(e) => handleDragOver(e, "folder", fld._id)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDropOnFolder(e, fld._id)}
                      />
                    );
                  })}
                  {selectedFolderId && (
                    <button
                      onClick={() => navigate("/")}
                      className="flex items-center gap-2 text-sm text-gray-500 hover:text-black transition"
                    >
                      <ArrowLeft size={18} />
                      Back to Folders
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* EXISTING FOLDER DETAILS PAGE */
          <div className="space-y-6 animate-fadeIn">
            {/* Keep your existing Folder Details interface here.
        Do not change its contents. */}
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* POPUP / MODAL FEATURES (As mapped out in wireframe sketch) */}
      {/* ======================================================== */}

      {/* 2. Input Link Popup Feature (from Input Link in Set lynk.) */}
      <AddLinkModal
        isOpen={isAddLinkModalOpen}
        onClose={() => setIsAddLinkModalOpen(false)}
        folder={activeFolder}
        categories={categories}
        onSave={handleAddLinkInFolder}
        onCreateCategory={handleCreateCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        loading={actionLoading}
      />

      {/* 3. Category Filter Popup for folder view */}
      <CategorySelectModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onCreateCategory={handleCreateCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </div>
  );
}

export default Feed;
