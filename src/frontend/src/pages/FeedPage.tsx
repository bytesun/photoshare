import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import { Camera, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { PhotoResponse } from "../backend";
import PhotoCard from "../components/PhotoCard";
import PhotoDetailModal from "../components/PhotoDetailModal";
import { useGetPhotoFeed } from "../hooks/useQueries";

function useOwnerNames(photos: PhotoResponse[] | undefined) {
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!photos) return;
    const initial: Record<string, string> = {};
    for (const p of photos) {
      const key = p.owner.toString();
      initial[key] = `${key.slice(0, 8)}...`;
    }
    setNames(initial);
  }, [photos]);

  return names;
}

export default function FeedPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: photos, isLoading } = useGetPhotoFeed();
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  const ownerNames = useOwnerNames(photos);

  const handleProfileClick = (principal: string) => {
    navigate({ to: "/profile/$principal", params: { principal } });
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {!isLoading && photos && photos.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-24"
          data-ocid="feed.empty_state"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Camera className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-display text-4xl font-bold text-foreground mb-3">
            No photos yet
          </h1>
          <p className="text-muted-foreground mb-8 text-lg max-w-md mx-auto">
            Be the first to share a moment. Upload your first photo and inspire
            others.
          </p>
          {identity ? (
            <Button
              onClick={() => navigate({ to: "/upload" })}
              className="bg-primary text-primary-foreground px-8"
              data-ocid="feed.primary_button"
            >
              Upload Your First Photo
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Sign in to start sharing.
            </p>
          )}
        </motion.div>
      )}

      {isLoading && (
        <div
          className="flex items-center justify-center py-32"
          data-ocid="feed.loading_state"
        >
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      )}

      {photos && photos.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground">
              Latest <span className="text-primary">Photos</span>
            </h1>
            {identity && (
              <Button
                onClick={() => navigate({ to: "/upload" })}
                size="sm"
                className="bg-primary text-primary-foreground"
                data-ocid="feed.secondary_button"
              >
                <Camera className="w-4 h-4 mr-2" /> Upload
              </Button>
            )}
          </div>

          <div className="photo-grid">
            {photos.map((photo, i) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                displayName={
                  ownerNames[photo.owner.toString()] ||
                  `${photo.owner.toString().slice(0, 8)}...`
                }
                onOpen={(p) => setSelectedPhotoId(p.id)}
                onAvatarClick={handleProfileClick}
                index={i}
              />
            ))}
          </div>
        </>
      )}

      <PhotoDetailModal
        photoId={selectedPhotoId}
        onClose={() => setSelectedPhotoId(null)}
        onProfileClick={(p) => {
          setSelectedPhotoId(null);
          handleProfileClick(p);
        }}
        ownerName={
          selectedPhotoId && photos
            ? ownerNames[
                photos
                  .find((p) => p.id === selectedPhotoId)
                  ?.owner.toString() || ""
              ] || "Unknown"
            : "Unknown"
        }
      />
    </main>
  );
}
