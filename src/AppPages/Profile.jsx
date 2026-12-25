import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getBookmarks } from "../api/bookmarks";
import { updateProfile } from "../api/profile";
// import user from "lucide-react"
import link from "../assets/lynk.png";
const avatars = ["Lynk-1", "Lynk-2", "Lynk-3", "Lynk-4", "Lynk-5", "Lynk-6"];

const getAvatarUrl = (seed) =>
  `https://api.dicebear.com/10.x/croodles-neutral/svg?seed=${encodeURIComponent(seed)}`;

function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [totalLinks, setTotalLinks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const username = user?.username || "User";
  const email = user?.email || "No email available";

  const profileImage =
    user?.profileImage || user?.Profileimage || getAvatarUrl(username);

  // Create a temporary preview for uploaded photos
  useEffect(() => {
    if (!pendingFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(pendingFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [pendingFile]);

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const response = await getBookmarks();

        const uniqueLinks = new Set(
          (response.bookmarks || []).map((bookmark) =>
            bookmark.link.trim().replace(/\/$/, ""),
          ),
        );

        setTotalLinks(uniqueLinks.size);
      } catch {
        setError("Could not load your saved links.");
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, []);

  const openEditor = () => {
    setPendingFile(null);
    setSelectedAvatar(null);
    setError("");
    setEditorOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image.");
      e.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setError("Image must be under 3 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedAvatar(null);
    setPendingFile(file);
    e.target.value = "";
  };

  const handleSaveImage = async () => {
    if (!pendingFile && !selectedAvatar) return;

    setSaving(true);
    setError("");

    try {
      let response;

      if (pendingFile) {
        const formData = new FormData();
        formData.append("Profileimage", pendingFile);

        response = await updateProfile(formData);
      } else {
        response = await updateProfile({
          avatarSeed: selectedAvatar,
        });
      }

      updateUser(response.user);

      setEditorOpen(false);
      setPendingFile(null);
      setSelectedAvatar(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update profile picture.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setSigningOut(true);
    setError("");

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Sign out failed.");
      setSigningOut(false);
    }
  };

  const displayedImage =
    previewUrl ||
    (selectedAvatar ? getAvatarUrl(selectedAvatar) : profileImage);

  
return (
  <div className="min-h-screen bg-[#F3EEE3] px-5 py-8 text-[#111111] sm:px-6">
    <main className="mx-auto flex w-full max-w-md flex-col gap-7">

      {/* Identity Card */}
      <section className="flex flex-col items-center gap-5 rounded-2xl border border-black/10 bg-white/70 p-7 text-center shadow-sm">

        <div className="relative">
          <img
            src={profileImage}
            alt="Profile"
            className="h-24 w-24 rounded-full border-2 border-[#D9541E]/30 object-cover"
          />

          <button
            onClick={openEditor}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F3EEE3] bg-[#D9541E] text-white shadow-md transition hover:scale-110"
            title="Customize profile image"
          >
            ✎
          </button>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-black tracking-tight">
            {username}
          </h1>
          <p className="text-sm text-black/50">
            @{username.replace(/\s+/g, "").toLowerCase()}
          </p>
          <p className="break-all text-xs text-black/40">
            {email}
          </p>
        </div>

        <button
          onClick={openEditor}
          className="rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-semibold transition hover:border-[#D9541E]/50 hover:text-[#D9541E]"
        >
          Edit profile photo
        </button>
      </section>

      {/* Collection Stats */}
      <section aria-label="Collection summary">
        <div className="rounded-2xl border border-black/10 bg-white/70 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-black/50">
                SAVED LINKS
              </p>
              <p className="mt-1 text-3xl font-black tabular-nums">
                {loading ? "..." : totalLinks}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D9541E]/10 text-xl text-[#D9541E]">
              ↗
            </div>
          </div>
          <p className="mt-2 text-xs text-black/40">
            Unique links in your collection
          </p>
        </div>
      </section>

      {/* Account Actions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Account</h2>

        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white/70 divide-y divide-black/10">

          <button
            type="button"
            onClick={openEditor}
            className="flex min-h-[72px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9541E]/10 text-lg text-[#D9541E]">
                ◉
              </span>
              <div>
                <p className="text-sm font-semibold">Profile picture</p>
                <p className="text-xs text-black/45">
                  Customize your profile appearance
                </p>
              </div>
            </div>
            <span className="text-lg text-black/30">›</span>
          </button>

          <a
            href="/privacy-policy"
            className="flex min-h-[72px] items-center justify-between gap-3 px-4 py-3 transition hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9541E]/10 text-lg text-[#D9541E]">
                ♧
              </span>
              <div>
                <p className="text-sm font-semibold">Privacy policy</p>
                <p className="text-xs text-black/45">
                  Learn how your data is handled
                </p>
              </div>
            </div>
            <span className="text-lg text-black/30">↗</span>
          </a>

        </div>
      </section>

      {/* Logout */}
      <section className="pt-1">
        <button
          onClick={handleLogout}
          disabled={signingOut}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-white/60 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {signingOut ? "Signing out..." : "Log   out"}
        </button>
      </section>

      <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-black/30">
        LYNK · YOUR LINKS, YOUR SPACE
      </p>
    </main>

    {/* Profile Image Editor — existing functionality preserved */}
    {editorOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-md sm:p-5">
        <div className="my-auto w-full max-w-md rounded-3xl border border-black/10 bg-[#F3EEE3] p-5 shadow-2xl sm:p-8">
          <div className="text-center">
            <h2 className="text-xl font-black">Change Profile Picture</h2>
            <p className="mt-1 text-xs text-black/50">
              Choose an image that represents you.
            </p>
          </div>

          <div className="mt-6 flex justify-center">
            <div className="rounded-full bg-[#D9541E] p-[3px]">
              <img
                src={displayedImage}
                alt="Selected profile preview"
                className="h-28 w-28 rounded-full border-4 border-[#F3EEE3] object-cover"
              />
            </div>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 w-full rounded-xl bg-[#D9541E] py-3 text-sm font-bold text-white transition hover:bg-[#B94317]"
          >
            Upload Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-widest text-black/50">
            Or choose an avatar
          </p>

          <div className="grid grid-cols-3 gap-3">
            {avatars.map((avatar) => (
              <button
                key={avatar}
                onClick={() => {
                  setPendingFile(null);
                  setSelectedAvatar(avatar);
                  setError("");
                }}
                className={`rounded-xl border-2 p-2 transition ${
                  selectedAvatar === avatar
                    ? "border-[#D9541E] bg-[#D9541E]/10"
                    : "border-black/10 bg-white hover:border-[#D9541E]/50"
                }`}
              >
                <img
                  src={getAvatarUrl(avatar)}
                  alt="Avatar option"
                  className="aspect-square w-full rounded-lg object-cover"
                />
              </button>
            ))}
          </div>

          <p className="mt-3 text-[11px] text-black/45">
            Maximum photo size: 3 MB
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => {
                setEditorOpen(false);
                setPendingFile(null);
                setSelectedAvatar(null);
              }}
              disabled={saving}
              className="flex-1 rounded-xl border border-black/15 py-3 text-sm font-semibold transition hover:bg-white"
            >
              Cancel
            </button>

            <button
              onClick={handleSaveImage}
              disabled={saving || (!pendingFile && !selectedAvatar)}
              className="flex-1 rounded-xl bg-[#D9541E] py-3 text-sm font-bold text-white transition hover:bg-[#B94317] disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

}

export default Profile;
