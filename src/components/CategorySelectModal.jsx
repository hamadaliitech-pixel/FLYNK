
import { useState } from "react";
import Modal from "./Modal";
import Button from "../components/Button.jsx";
import Input from "../components/Input.jsx";
import { Trash, Pencil, Check, X } from "lucide-react";

function CategorySelectModal({
  isOpen,
  onClose,
  categories = [],
  selectedCategory,
  onSelectCategory,
  onCreateCategory,
  onRenameCategory,
  onDeleteCategory,
  zIndex = "z-[60]",
  showAllOption = false,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [creatingLoading, setCreatingLoading] = useState(false);

  const resetForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setNewTitle("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const title = newTitle.trim();
    if (!title || creatingLoading) return;

    setCreatingLoading(true);

    try {
      if (editingId) {
        const result = await onRenameCategory(editingId, title);

        if (!result) return;

        resetForm();
      } else {
        const created = await onCreateCategory(title);

        if (!created?._id) return;

        resetForm();
        onSelectCategory(created._id);
        onClose();
      }
    } finally {
      setCreatingLoading(false);
    }
  };

  const startRename = (cat) => {
    setEditingId(cat._id);
    setIsCreating(false);
    setNewTitle(cat.title);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Manage categories"
      zIndex={zIndex}
    >
      <div className="h-[min(40vh,560px)] flex flex-col min-h-0 gap-2">

        {/* Header */}
        <div className="shrink-0">
          
          <p className="text-sm mb-3 text-gray-500">
            Create, rename, or remove categories
          </p>
        </div>

        {/* Create / Rename */}
        <form onSubmit={handleSubmit} className="flex gap-4 mb-1 shrink-0">
          <div className="flex-1 min-w-0 ">
            <Input
              placeholder={
                editingId ? "Rename category..." : "New category name..."
              }
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <Button
            type="submit"
            loading={creatingLoading}
            disabled={!newTitle.trim() || creatingLoading}
            className="shrink-0 bg-[#D9541E] hover:bg-[#c44818] text-white px-5"
          >
            {editingId ? "Save" : "Create"}
          </Button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100"
              title="Cancel rename"
            >
              <X size={18} />
            </button>
          )}
        </form>

        {/* Category List */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">

          {showAllOption && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory("ALL");
                onClose();
              }}
              className={`w-full flex justify-between items-center px-3 py-3 rounded-xl text-sm ${
                selectedCategory === "ALL"
                  ? "bg-[#F3EEE3] text-[#111111] font-semibold"
                  : "bg-gray-50 text-gray-700 hover:bg-[#F3EEE3]"
              }`}
            >
              <span>All</span>
              {selectedCategory === "ALL" && <Check size={17} />}
            </button>
          )}

          {!showAllOption && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory("");
                onClose();
              }}
              className={`w-full flex justify-between items-center px-3 py-3 rounded-xl text-sm ${
                !selectedCategory
                  ? "bg-[#F3EEE3] text-[#111111] font-semibold"
                  : "bg-gray-50 text-gray-700 hover:bg-[#F3EEE3]"
              }`}
            >
              <span>No Category (All Lynk)</span>
              {!selectedCategory && <Check size={17} />}
            </button>
          )}

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat._id;

            return (
              <div
                key={cat._id}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
                  isSelected
                    ? "bg-[#F3EEE3] border-[#D9541E]/30"
                    : "bg-white border-gray-100 hover:bg-gray-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat._id);
                    onClose();
                  }}
                  className="flex-1 flex items-center gap-3 min-w-0 text-left py-1"
                >
                  <span className="text-[#D9541E]">
                    {isSelected ? "☑" : "☐"}
                  </span>

                  <span className="text-sm font-medium text-[#111111] truncate">
                    {cat.title}
                  </span>
                </button>

                <button
                  type="button"
                  title={`Rename ${cat.title}`}
                  onClick={() => startRename(cat)}
                  className="p-2 rounded-full text-gray-400 hover:text-[#111111] hover:bg-gray-100"
                >
                  <Pencil size={16} />
                </button>

                <button
                  type="button"
                  title={`Delete ${cat.title}`}
                  onClick={() => onDeleteCategory(cat._id)}
                  className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50"
                >
                  <Trash size={16} />
                </button>
              </div>
            );
          })}

          {categories.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-8">
              No categories yet. Create your first one.
            </p>
          )}
        </div>

        {/* Fixed Bottom Footer */}
        <div className="shrink-0 mt-auto pt-3 border-t border-gray-100">
          <Button
            type="button"
            onClick={handleClose}
            className="w-full bg-[#111111] text-white hover:bg-[#333333]"
          >
            Done
          </Button>
        </div>

      </div>
    </Modal>
  );
}

export default CategorySelectModal;
