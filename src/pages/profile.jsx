import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import Modal from "react-modal";
import { Link } from "react-router-dom";
import {
  Clock,
  PlayCircle,
  CheckCircle2,
  Pencil,
  Plus,
  ChevronRight,
  CalendarDays,
  Film,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { CATEGORIES, useWatchlist } from "../watchlist/WatchlistContext";
import MovieCard from "../components/ui/MovieCard";

Modal.setAppElement("#root"); // Required for accessibility

// Profile image is stored locally per user while Firebase is set aside.
const imageKey = (uid) => `mm_profileImage_${uid}`;

const CATEGORY_ICONS = {
  toWatch: Clock,
  watching: PlayCircle,
  watched: CheckCircle2,
};

export const Profile = () => {
  const { user } = useAuth();
  const { counts, lists } = useWatchlist();
  const [profileImage, setProfileImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileImage(localStorage.getItem(imageKey(user.uid)) || null);
    }
  }, [user]);

  // Most-recently-added titles across every category.
  const recent = useMemo(() => {
    return CATEGORIES.flatMap(({ id }) => lists[id] || [])
      .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))
      .slice(0, 6);
  }, [lists]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target.result; // Base64-encoded image
      try {
        localStorage.setItem(imageKey(user.uid), imageData);
        setProfileImage(imageData);
        toast.success("Image uploaded successfully!");
      } catch {
        toast.error("Failed to upload image.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteImage = () => {
    localStorage.removeItem(imageKey(user.uid));
    setProfileImage(null);
    toast.success("Image deleted successfully!");
    setIsModalOpen(false);
  };

  const handleEditImage = () => {
    setIsModalOpen(false);
    document.getElementById("imageUploadInput").click();
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <h1 className="text-xl font-semibold text-gray-800">Please log in</h1>
        <Link
          to="/signin"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const initial = (user.displayName || user.email || "U").charAt(0).toUpperCase();
  const total = CATEGORIES.reduce((sum, { id }) => sum + (counts[id] ?? 0), 0);
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Identity card */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="h-36 bg-gray-200" />

        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col items-center gap-4 sm:flex-row sm:items-end">
            <div className="relative">
              <div
                className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gray-200 ring-4 ring-white shadow-lg"
                style={{
                  backgroundImage: `url(${profileImage || ""})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {!profileImage && (
                  <span className="text-4xl font-semibold text-blue-700">{initial}</span>
                )}
              </div>
              <button
                className="absolute bottom-1 right-1 rounded-full bg-blue-600 p-2 text-white shadow-md transition-colors hover:bg-blue-500"
                onClick={() => {
                  if (profileImage) setIsModalOpen(true);
                  else document.getElementById("imageUploadInput").click();
                }}
                aria-label="Change profile picture"
              >
                {profileImage ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </button>
            </div>

            <div className="text-center sm:mb-1 sm:text-left">
              <h1 className="text-2xl font-bold text-gray-900">{user.displayName}</h1>
              <p className="text-sm text-gray-500">{user.email}</p>
              {memberSince && (
                <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-gray-400 sm:justify-start">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Member since {memberSince}
                </p>
              )}
            </div>

            <Link
              to="/watchlist"
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:mb-1 sm:ml-auto"
            >
              View watchlist
            </Link>
          </div>

          <input
            type="file"
            accept="image/*"
            id="imageUploadInput"
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="text-3xl font-bold text-gray-900">{total}</div>
          <div className="text-sm text-gray-500">Total saved</div>
        </div>
        {CATEGORIES.map(({ id, label }) => {
          const Icon = CATEGORY_ICONS[id];
          return (
            <Link
              key={id}
              to={`/watchlist?tab=${id}`}
              className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </span>
                <ChevronRight className="h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{counts[id] ?? 0}</div>
                <div className="text-sm text-gray-500">{label}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recently added */}
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recently added</h2>
          {recent.length > 0 && (
            <Link to="/watchlist" className="text-sm font-medium text-blue-600 hover:underline">
              See all
            </Link>
          )}
        </div>

        {recent.length > 0 ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recent.map((item) => (
              <MovieCard
                key={`${item.mediaType}-${item.id}`}
                item={item}
                mediaType={item.mediaType}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-14 text-center">
            <Film className="mb-3 h-10 w-10 text-gray-300" />
            <p className="font-medium text-gray-700">Your watchlist is empty</p>
            <p className="mt-1 text-sm text-gray-500">
              Add movies and shows to see them here.
            </p>
            <Link
              to="/genres"
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
            >
              Browse titles
            </Link>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        contentLabel="Edit or Delete Image"
        className="mx-auto mt-20 w-80 rounded-2xl bg-white p-6 shadow-lg"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[100]"
      >
        <h2 className="mb-4 text-lg font-bold">Edit Profile Picture</h2>
        <button
          className="mb-2 w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-500"
          onClick={handleEditImage}
        >
          Change Image
        </button>
        <button
          className="w-full rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
          onClick={handleDeleteImage}
        >
          Remove Image
        </button>
      </Modal>
    </div>
  );
};
