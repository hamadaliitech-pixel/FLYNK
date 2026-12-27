
import { Construction } from "lucide-react";

export default function Maintenance() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F3EEE3] px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D9541E]/10">
          <Construction size={32} className="text-[#D9541E]" />
        </div>

        <h1 className="text-4xl font-bold text-[#111111]">LYNK</h1>

        <h2 className="mt-4 text-2xl font-semibold text-[#111111]">
          Something better is coming.
        </h2>

        <p className="mt-3 text-gray-600 leading-relaxed">
          We're working behind the scenes to improve LYNK.
          Our website will be back soon.
        </p>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#D9541E]/10 px-4 py-2 text-sm text-[#D9541E]">
          <span className="h-2 w-2 rounded-full bg-[#D9541E] animate-pulse" />
          Under Development
        </div>
      </div>
    </main>
  );
}
