import { useState, useEffect } from "react";
import Modal from "./Modal";
import Button from "./Button";
import Input from "./Input";
import CategorySelectModal from "./CategorySelectModal";

function AddLinkModal({
  isOpen,
  onClose,
  folder,
  categories = [],
  onSave,
  onCreateCategory,
  onDeleteCategory,
  loading = false,
}) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [domainWarning, setDomainWarning] = useState("");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setTitle("");
      setLink("");
      setCategoryId("");
      setDomainWarning("");
      setIsCategoryModalOpen(false);
      setDuplicateInfo(null);
    }
  }, [isOpen]);

  // Check domain match against current folder if folder name looks like a domain name
  const handleLinkChange = (e) => {
    const val = e.target.value;
    setLink(val);

    if (val.trim() && folder?.name) {
      try {
        const clean = val.startsWith("http") ? val : `https://${val}`;
        const parsed = new URL(clean);
        const domain = parsed.hostname.replace(/^www\./, "").toLowerCase();
        const folderLower = folder.name.toLowerCase();

        // If folder is like "youtube" and link is "twitter.com", show friendly hint
        if (
          !domain.includes(folderLower) &&
          !folderLower.includes(domain.split(".")[0])
        ) {
          setDomainWarning(
            `Note: This folder is "${folder.name}". Your link domain is "${domain}".`,
          );
        } else {
          setDomainWarning("");
        }
      } catch {
        setDomainWarning("");
      }
    } else {
      setDomainWarning("");
    }
  };

  const selectedCategoryObj = categories.find((c) => c._id === categoryId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !link.trim()) return;

    const payload = {
      title: title.trim(),
      link: link.trim(),
      category: categoryId || null,
      folder: folder?._id,
    };

    try {
      await onSave(payload);
      onClose();
    } catch (error) {
      if (error.response?.status === 409 && error.response?.data?.duplicate) {
        setDuplicateInfo({
          existing: error.response.data.existingBookmark,
          payload,
        });
        return;
      }

      console.error("Bookmark save failed:", error);
    }
  };

  const handleSaveAnyway = async () => {
    try {
      await onSave({
        ...duplicateInfo.payload,
        allowDuplicate: true,
      });

      setDuplicateInfo(null);
      onClose();
    } catch (error) {
      console.error("Duplicate bookmark save failed:", error);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={folder ? `Add Link to ${folder.name}` : "Input Link"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. My Favorite Video"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />

          <Input
            label="Link.."
            placeholder="https://..."
            value={link}
            onChange={handleLinkChange}
            required
          />

          {domainWarning && (
            <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg p-2.5">
              ⚠️ {domainWarning}
            </p>
          )}
          {duplicateInfo && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 space-y-3">
              <p className="text-sm font-semibold text-amber-300">
                ⚠️ You've already saved this link!
              </p>

              <div className="text-xs text-gray-300">
                <p>Existing bookmark: {duplicateInfo.existing.title}</p>
                <p className="truncate">{duplicateInfo.existing.link}</p>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setDuplicateInfo(null)}
                >
                  Cancel
                </Button>

                <Button size="md" loading={loading} onClick={handleSaveAnyway}>
                  Save Anyway
                </Button>
              </div>
            </div>
          )}

          {/* Add To Category Feature as in sketch */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-medium text-gray-300">
              Add To Category
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex-1 flex items-center justify-between rounded-xl border border-[#456556] bg-[#10261F] px-4 py-2.5 text-sm text-white hover:border-[#D9541E] transition group"
              >
                <div className="flex items-center gap-2 truncate">
                  <span>🏷️</span>
                  <span
                    className={
                      selectedCategoryObj
                        ? "text-[#D9541E] font-semibold truncate"
                        : "text-gray-300 truncate"
                    }
                  >
                    {selectedCategoryObj
                      ? selectedCategoryObj.title
                      : "No Category (All Lynk)"}
                  </span>
                </div>

                <span className="text-xs text-[#D9541E] font-semibold flex items-center gap-1 group-hover:underline">
                  <span>Select category...</span>
                  <span>›</span>
                </span>
              </button>

              {categoryId && (
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className="p-2 text-xs text-gray-400 hover:text-white rounded-lg hover:bg-[#10261F]"
                  title="Remove category"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#456556]/40">
            <Button variant="secondary" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="md"
              loading={loading}
              disabled={!title.trim() || !link.trim()}
              className="font-bold px-6"
            >
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* Select Category Popup Feature triggered from Add To Category */}
      <CategorySelectModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        selectedCategory={categoryId}
        onSelectCategory={(id) => setCategoryId(id)}
        onCreateCategory={onCreateCategory}
        onDeleteCategory={onDeleteCategory}
        zIndex="z-[60]"
      />
    </>
  );
}

export default AddLinkModal;
