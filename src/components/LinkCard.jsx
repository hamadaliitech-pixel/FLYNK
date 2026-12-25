import { useState, useEffect } from "react";
import Button from "./Button";
import { Pin, PinOff, LineSquiggle, Trash, Folder,MessageCirclePlus } from "lucide-react";
import { ChevronLeft } from "lucide-react";
function LinkCard({
  bookmark,
  folderName,
  categories = [],
  onUpdateCategory,
  onDelete,
  onRename,
  isDraggable = true,
  onDragStart,
  onDragEnd,
  onTogglePin,
  isDragged = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(bookmark.title);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [actionsReady, setActionsReady] = useState(false);

  useEffect(() => {
    if (!actionsOpen) {
      setActionsReady(false);
      return;
    }

    const timer = setTimeout(() => {
      setActionsReady(true);
    }, 700);

    return () => clearTimeout(timer);
  }, [actionsOpen]);

  const handleToggleActions = () => {
    if (actionsOpen) {
      setActionsReady(false);
      setActionsOpen(false);
    } else {
      setActionsOpen(true);
    }
  };
  const handleSaveRename = async () => {
    if (!editTitle.trim() || editTitle.trim() === bookmark.title) {
      setIsEditing(false);
      return;
    }
    if (onRename) {
      await onRename(bookmark._id, editTitle.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      draggable={isDraggable && !isEditing}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`group rounded-2xl bg-[#D9541E] p-3 border transition-all duration-150 flex flex-col justify-between gap-3 shadow-lg ${
        isDragged
          ? "opacity-30 border-dashed border-[#D9541E] scale-95"
          : "border-[#456556] hover:border-[#D9541E]/70 hover:shadow-lg cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Title & Grip */}
      <div className="space-y-1.5 ">
        <div className="flex items-start justify-between gap-1">
          {isEditing ? (
            <div className="flex-1 flex gap-1">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
                className="flex-1 rounded-lg border border-[#D9541E] bg-[#111111]/20 px-2 text-sm text-white outline-none"
              />
              <Button
                className="bg-black"
                variant="accent"
                onClick={handleSaveRename}
              >
                Save
              </Button>
              <Button
                variant="accent"
                size="sm"
                className="text-black"
                onClick={() => {
                  setEditTitle(bookmark.title);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex  justify-between w-full gap-2 truncate">
              <div className="flextruncate flex justify-between items-center w-full">
                <h4
                  className="font-bold text-white text-base truncate tracking-wide
group-hover:text-[#111111]
transition-all duration-300 ease-out
group-hover:scale-100"
                >
                  {bookmark.title}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    window.open(bookmark.link, "_blank", "noopener,noreferrer")
                  }
                  className="text-xs text-[#111111] bg-[#F3EEE3] truncate block font-mono opacity-90 hover:opacity-100 text-left px-3 py-2 rounded-full hover:bg-[#9c391297] hover:text-[#F3EEE3] transition-all duration-150 ease-out"
                  title={bookmark.link}
                >
                  Link
                </button>
              </div>
            </div>
          )}
        </div>

        {/* URL Link */}

        {/* Creator & Platform */}
        <div className="flex items-center ml-1 gap-2 text-[11px] text-white">
          {bookmark.creator && <span>{bookmark.creator}</span>}

          {bookmark.creator && bookmark.platform && <span>•</span>}

          {bookmark.platform && <span>{bookmark.platform}</span>}
        </div>
      </div>

      {/* CATEGORY LABEL */}
      <div className="flex items-center ml-1 gap-1.5 mt-1">
        <Folder size={12} className="text-[#F3EEE3]/80" />

        <span className="text-[11px] font-medium text-[#F3EEE3]/90 truncate">
          {categories.find(
            (cat) =>
              cat._id ===
              (typeof bookmark.category === "object"
                ? bookmark.category?._id
                : bookmark.category),
          )?.title || "Uncategorized"}
        </span>
      </div>

      {/* Footer Info & Delete button as in sketch */}

      <div
        className={`relative flex  items-center h-9 transition-all duration-500 ${
          actionsOpen ? "w-52" : "w-9"
        }`}
      >
        {/* MASTER ARROW */}
        <button
          type="button"
          onClick={handleToggleActions}
          className="absolute left-0 top-0 z-45 size-9 rounded-full
      bg-[#F3EEE3] border border-[#111111]/20
      text-[#D9541E] flex items-center justify-center
      shadow-md hover:scale-110 transition-all duration-300"
          title={actionsOpen ? "Collapse actions" : "Expand actions"}
        >
          <ChevronLeft
            size={17}
            className={`transition-transform duration-500 ${
              actionsOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* PIN */}
        <button
          type="button"
          disabled={!actionsReady}
          onClick={() => onTogglePin?.(bookmark._id, !bookmark.isPinned)}
          className={`absolute top-0 z-40 size-9 rounded-full bg-[#F3EEE3]
      border border-[#111111]/20 flex items-center justify-center shadow-md
      transition-all duration-500
      ${actionsReady ? "pointer-events-auto" : "pointer-events-none"}
      ${actionsOpen ? "left-11 opacity-100 rotate-0" : "left-2 opacity-100"}`}
          title={bookmark.isPinned ? "Unpin" : "Pin"}
        >
          {bookmark.isPinned ? (
            <Pin size={17} className="text-[#D9541E]" />
          ) : (
            <PinOff size={17} className="text-[#111111]" />
          )}
        </button>

        {/* EDIT */}
        <button
          type="button"
          disabled={!actionsReady}
          onClick={() => {
            setIsEditing(true);
            setActionsReady(false);
            setActionsOpen(false);
          }}
          className={`absolute top-0 z-30 size-9 rounded-full bg-[#F3EEE3]
      border border-[#111111]/20 flex items-center justify-center shadow-md
      transition-all duration-500
      ${actionsReady ? "pointer-events-auto" : "pointer-events-none"}
      ${
        actionsOpen
          ? "left-21 opacity-100 rotate-0"
          : "left-4 opacity-75 rotate-[-25deg]"
      }`}
          title="Rename"
        >
          <LineSquiggle size={17} className="text-[#111111]" />

        </button>

        {/* DELETE */}
        <button
          type="button"
          disabled={!actionsReady}
          onClick={async () => {
            try {
              await onDelete?.(bookmark._id);
              setActionsReady(false);
              setActionsOpen(false);
            } catch (err) {
              console.error("Delete failed:", err);
            }
          }}
          className={`absolute top-0 z-20 size-9 rounded-full bg-[#F3EEE3]
      border border-[#111111]/20 flex items-center justify-center shadow-md
      transition-all duration-700
      ${actionsReady ? "pointer-events-auto" : "pointer-events-none"}
      ${
        actionsOpen
          ? "left-31 opacity-100 rotate-0"
          : "left-6 opacity-50 -rotate-45"
      }`}
          title="Delete"
        >
          <Trash size={17} className="text-[#111111]" />
        </button>

        {/* CATEGORY */}
        <div
          className={`absolute top-0 z-10 size-9 rounded-full bg-[#F3EEE3]
    border border-[#111111]/20 flex items-center justify-center shadow-md
    transition-all duration-700
    ${actionsReady ? "pointer-events-auto" : "pointer-events-none"}
    ${
      actionsOpen
        ? "left-41 opacity-100 rotate-0"
        : "left-8 opacity-0 -rotate-45"
    }`}
          title="Change category"
        >
          <select
            disabled={!actionsReady}
            value={
              typeof bookmark.category === "object" &&
              bookmark.category !== null
                ? bookmark.category._id || ""
                : bookmark.category || ""
            }
            onChange={async (e) => {
              const categoryId = e.target.value;

              try {
                await onUpdateCategory?.(bookmark._id, categoryId);
              } catch (err) {
                console.error("Category update failed:", err);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="absolute text-black inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label="Change category"
          >
            <option value="">Uncategorized</option>

            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.title}
              </option>
            ))}
          </select>

          <MessageCirclePlus size={17} className="text-[#111111] pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

export default LinkCard;
