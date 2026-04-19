import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ImageIcon, Link2, Unlock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetAlbumByShareToken,
  useGetAlbumPhotos,
} from "../hooks/useQueries";

const SKELETON_IDS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

export default function PublicAlbumPage() {
  const { token } = useParams({ from: "/albums/shared/$token" });
  const [copied, setCopied] = useState(false);

  const { data: album, isLoading: albumLoading } =
    useGetAlbumByShareToken(token);
  const { data: photos, isLoading: photosLoading } = useGetAlbumPhotos(
    album?.id ?? null,
  );

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  if (albumLoading) {
    return (
      <main
        className="container mx-auto px-4 py-10"
        data-ocid="public_album.loading_state"
      >
        <Skeleton className="h-4 w-24 mb-8" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-64 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {SKELETON_IDS.map((id) => (
            <Skeleton key={id} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      </main>
    );
  }

  if (!album) {
    return (
      <main
        className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center"
        data-ocid="public_album.error_state"
      >
        <ImageIcon className="w-14 h-14 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold text-foreground">
          Album not found
        </h2>
        <p className="text-muted-foreground text-sm mt-1 mb-6">
          This shared album link may be invalid or the album has been made
          private.
        </p>
        <Link to="/">
          <Button variant="outline" data-ocid="public_album.home_button">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Feed
          </Button>
        </Link>
      </main>
    );
  }

  return (
    <main
      className="container mx-auto px-4 py-10"
      data-ocid="public_album.page"
    >
      {/* Album Header */}
      <div className="album-header mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="album-header-title">{album.title}</h1>
              <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border text-muted-foreground">
                <Unlock className="w-3 h-3" />
                Public Collection
              </span>
            </div>
            {album.description && (
              <p className="text-muted-foreground text-sm mt-1">
                {album.description}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              {Number(album.photoCount)} photos
            </p>
          </div>

          <div className="album-header-actions">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyShareLink}
              className="border-border"
              data-ocid="public_album.share_button"
            >
              <Link2 className="w-3.5 h-3.5 mr-1.5" />
              {copied ? "Copied!" : "Copy Link"}
            </Button>
          </div>
        </div>
      </div>

      {/* Photos Grid */}
      {photosLoading ? (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          data-ocid="public_album.loading_state"
        >
          {SKELETON_IDS.map((id) => (
            <Skeleton key={id} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      ) : !photos?.length ? (
        <div
          className="flex flex-col items-center justify-center py-20 gap-3 text-center"
          data-ocid="public_album.empty_state"
        >
          <ImageIcon className="w-12 h-12 text-muted-foreground/30" />
          <h3 className="font-semibold text-foreground">
            No photos in this album
          </h3>
          <p className="text-muted-foreground text-sm">
            The owner hasn't added any photos yet.
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          data-ocid="public_album.photo_grid"
        >
          {photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
              className="relative aspect-square rounded-lg overflow-hidden bg-secondary group"
              data-ocid={`public_album.photo.${i + 1}`}
            >
              <img
                src={photo.blob.getDirectURL()}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="absolute bottom-0 left-0 right-0 p-2.5 translate-y-1 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                <p className="text-xs font-medium text-foreground truncate">
                  {photo.title}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}
