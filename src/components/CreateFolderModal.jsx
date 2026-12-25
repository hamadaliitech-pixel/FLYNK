import { useState, useEffect, useRef } from "react";
// import { IconFolderPlus } from "@tabl";
import folder from "../assets/folder.png";
import Button from "./Button";
import Input from "./Input";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui/empty";

function CreateFolderModal({ isOpen, onClose, onCreate, loading = false }) {
  const [name, setName] = useState("");
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (cardRef.current && !cardRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleSubmit = async (e) => {
  e.preventDefault();

  const trimmedName = name.trim();

  if (!trimmedName || loading) return;

  const success = await onCreate(trimmedName);

  if (success) {
    setName("");
    onClose();
  }
};

  if (!isOpen) return null;

  return (
    <Empty
      className="w-full gap-5 rounded-2xl border border-white/40 bg-white/75 p-5 shadow-2xl shadow-black/10 backdrop-blur-2xl"
      ref={cardRef}
    >
      <EmptyHeader className="gap-2">
        <EmptyMedia
          variant="icon"
          className="size-12 rounded-xl bg-[#D9541E]/10 text-[#D9541E]"
        >
          <img src={folder} alt="Folder" className="size-6" />
        </EmptyMedia>

        <EmptyTitle className="text-lg font-bold tracking-tight text-[#17251F]">
          Create New Folder
        </EmptyTitle>

        <EmptyDescription className="text-xs text-gray-500">
          Give your saved links a place to belong.
        </EmptyDescription>
      </EmptyHeader>

      <EmptyContent className="w-full">
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <Input
            label="Folder Name"
            placeholder="e.g. YouTube, Work, Research..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />

          <div className="flex items-center justify-end gap-2 border-t border-black/5 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="rounded-xl px-4"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="md"
              loading={loading}
              disabled={!name.trim()}
              className="rounded-xl bg-[#D9541E] px-5 font-semibold text-white shadow-md shadow-[#D9541E]/20 hover:bg-[#bd4517]"
            >
              Create Folder
            </Button>
          </div>
        </form>
      </EmptyContent>
    </Empty>
  );
}

export default CreateFolderModal;
