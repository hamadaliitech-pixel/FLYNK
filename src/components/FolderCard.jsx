
import { Folder } from "@/components/ui/folder";
import { Trash, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function FolderCard({
  folder,
  linkCount = 0,
  onClick,
  onDelete,
  isDropTarget = false,
  onDragOver,
  onDragLeave,
  onDrop,
  showDelete,
  setShowDelete,
}) {
  return (
    <div  
      onClick={onClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onContextMenu={(e) => e.preventDefault()}
      className={`group relative flex flex-col justify-between w-full p-2 sm:p-5 rounded-xl sm:rounded-2xl bg-transparent cursor-pointer select-none sm:shadow-md ${
        isDropTarget ? "sm:ring-2 sm:ring-[#D9541E]" : ""
      }`}
    >
      {onDelete && (
  <div
    className="absolute top-2 right-0 sm:top-4 sm:right-4 z-20"
    onClick={(e) => e.stopPropagation()}
  >
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="p-2 rounded-full text-[#111111] hover:bg-[#D9541E]/10"
          />
        }
      >
        <MoreVertical size={20} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="right"
        align="end"
        sideOffset={6}
        className="w-36"
      >
        <DropdownMenuItem
          onClick={() => onDelete(folder._id)}
          className="text-red-600 focus:text-red-600"
        >
          <Trash className="mr-2 size-4" />
          Delete Folder
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
)}

      {/* Folder content */}
      <div className="flex items-center justify-center sm:justify-between gap-2">
        <div className="flex flex-col items-center gap-2 sm:gap-3 min-w-0">
          <Folder
            label={folder.name}
             color={showDelete === folder._id ? "#F3EEE3" : "#D9541E"}
            size={1.2}
            items={(folder.bookmarks || []).slice(0, 3).map((bookmark) => (
              <span key={bookmark._id}>{bookmark.title}</span>
            ))}
          />

          <h3 className="font-semibold text-black text-sm text-center truncate w-full">
            {folder.name.charAt(0).toUpperCase() + folder.name.slice(1)}
          </h3>
        </div>
      </div>

      {/* Folder footer */}
      <div className="hidden sm:flex items-center justify-between text-xs pt-3 border-t mt-2 border-[#D9541E]/40 text-black">
        <span>
          {linkCount} {linkCount === 1 ? "Link" : "Links"}
        </span>

        <span className="text-[#D9541E] opacity-0 group-hover:opacity-100">
          Open →
        </span>
      </div>
    </div>
  );
}

export default FolderCard;
