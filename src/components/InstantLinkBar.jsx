import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";
import lynkBg from "../assets/Lynk-Card.svg";
import { Input } from "@/components/ui/input";

function InstantLinkBar({ onSave, loading = false }) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!url.trim()) return;

  await onSave({
    title: title.trim(), // Empty means: generate title in backend
    link: url.trim(),
    category: null,
  });

  setUrl("");
  setTitle("");
};

  return (
    <>
      <section
        style={{ backgroundImage: `url(${lynkBg})` }}
        className="rounded-2xl bg-[#D9541E] shadow-lg bg-cover bg-center bg-no-repeat p-5 space-y-3
  transition-all duration-300 ease-out
  hover:scale-[1.01] hover:shadow-xl
  focus-within:scale-[1.01]"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex justify-between w-full items-center gap-2">
            <h2
              className="text-base pl-2 text-[#ffffff] tracking-wide font-bold
            "
            >
              INSTANT LINKS
            </h2>
            <AnimatedTooltip
              content="Automatically save links to the corresponding user-created folder
              based on their URL domain, without assigning a category."
              side="left"
            >
              <button aria-label="Copy link" className="flex tems-center">
                <Info
                  size={15}
                  className="text-[#ffffff] group-hover:text-[#ffffff]"
                />
              </button>
            </AnimatedTooltip>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <Input
            type="text"
            placeholder="Paste link here (e.g. youtube.com/watch?v=...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="flex-1 rounded-xl border border-[#456556] bg-[#10261F] px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none
transition-all duration-300 ease-out
hover:scale-[1.02] focus:scale-[1.02]
focus:border-[#D9541E]"
          />
          <Input
            type="text"
            placeholder="Optional Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:w-48 rounded-xl border-[#64706a] bg-[#10261F] px-4 py-2.5 text-sm text-white placeholder-white w-2/3 outline-none
transition-all duration-300 ease-out
hover:scale-[1.02] focus:scale-[1.02]
focus:border-[#D9541E]"
          />
          <Button
            type="submit"
            loading={loading}
            disabled={!url.trim()}
            size="md"
            className="rounded-xl bg-[#111111] text-white px-4 py-2 font-bold w-1/2 sm:w-auto"
          >
            Set Lynk
          </Button>
        </form>
      </section>
    </>
  );
}

export default InstantLinkBar;
