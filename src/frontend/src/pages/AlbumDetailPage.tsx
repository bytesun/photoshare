import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  ImageIcon,
  Link2,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PhotoResponse } from "../backend";
import {
  useAddPhotoToAlbum,
  useDeleteAlbum,
  useGetAlbum,
  useGetAlbumPhotos,
  useGetUserPhotos,
  useRemovePhotoFromAlbum,
  useSetAlbumVisibility,
} from "../hooks/useQueries";

const SKELETON_IDS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

interface AddPhotosModalProps {
  open: boolean;
  onClose: () => void;
  albumId: string;
  existingPhotoIds: Set<string>;
  userPhotos: PhotoResponse[];
  isLoading: boolean;
}

function AddPhotosModal({
  open,
  onClose,
  albumId,
  existingPhotoIds,
  userPhotos,
  isLoading,
}: AddPhotosModalProps) {
  const [adding, setAdding] = useState<string | null>(null);
  const addPhoto = useAddPhotoToAlbum();

  const availablePhotos = userPhotos.filter((p) => !existingPhotoIds.has(p.id));

  const handleAdd = async (photoId: string) => {
    setAdding(photoId);
    try {
      await addPhoto.mutateAsync({ albumId, photoId });
      toast.success("Photo added to album");
    } catch {
      toast.error("Failed to add photo");
    } finally {
      setAdding(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="bg-card border-border max-w-2xl"
        data-ocid="add_photos.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Add Photos to Album
          </DialogTitle>
        </DialogHeader>
        <div className="pt-2 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="grid grid-cols-3 gap-3">
              {SKELETON_IDS.slice(0, 6).map((id) => (
                <Skeleton key={id} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : availablePhotos.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 gap-3 text-center"
              data-ocid="add_photos.empty_state"
            >
              <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
              <p className="text-muted-foreground text-sm">
                All your photos are already in this album.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {availablePhotos.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  className="group relative aspect-square rounded-lg overflow-hidden bg-secondary cursor-pointer"
                  onClick={() => handleAdd(photo.id)}
                  data-ocid={`add_photos.item.${i + 1}`}
                >
                  <img
                    src={photo.blob.getDirectURL()}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {adding === photo.id ? (
                      <Loader2 className="w-6 h-6 text-primary animate-spin" />
                    ) : (
                      <Plus className="w-6 h-6 text-foreground" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        <DialogFooter className="pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            data-ocid="add_photos.close_button"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AlbumDetailPage() {
  const { albumId } = useParams({ from: "/albums/$albumId" });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const owner = identity?.getPrincipal() ?? null;

  const { data: album, isLoading: albumLoading } = useGetAlbum(albumId);
  const { data: photos, isLoading: photosLoading } = useGetAlbumPhotos(albumId);
  const { data: userPhotos, isLoading: userPhotosLoading } =
    useGetUserPhotos(owner);

  const removePhoto = useRemovePhotoFromAlbum();
  const deleteAlbum = useDeleteAlbum();
  const setVisibility = useSetAlbumVisibility();

  const [addPhotosOpen, setAddPhotosOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isOwner = album && owner && album.owner.toString() === owner.toString();

  const existingPhotoIds = new Set((photos ?? []).map((p) => p.id));

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/albums/shared/${album?.shareToken}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Share link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemovePhoto = async (photoId: string) => {
    setRemovingId(photoId);
    try {
      await removePhoto.mutateAsync({ albumId, photoId });
      toast.success("Photo removed from album");
    } catch {
      toast.error("Failed to remove photo");
    } finally {
      setRemovingId(null);
    }
  };

  const handleToggleVisibility = async (isPublic: boolean) => {
    try {
      await setVisibility.mutateAsync({ albumId, isPublic });
      toast.success(isPublic ? "Album is now public" : "Album is now private");
    } catch {
      toast.error("Failed to update visibility");
    }
  };

  const handleDeleteAlbum = async () => {
    try {
      await deleteAlbum.mutateAsync(albumId);
      toast.success("Album deleted");
      navigate({ to: "/albums" });
    } catch {
      toast.error("Failed to delete album");
    }
  };

  if (albumLoading) {
    return (
      <main
        className="container mx-auto px-4 py-10"
        data-ocid="album_detail.loading_state"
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
        data-ocid="album_detail.error_state"
      >
        <ImageIcon className="w-14 h-14 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold text-foreground">
          Album not found
        </h2>
        <p className="text-muted-foreground text-sm mt-1 mb-6">
          This album may have been deleted or made private.
        </p>
        <Link to="/albums">
          <Button variant="outline" data-ocid="album_detail.back_button">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Albums
          </Button>
        </Link>
      </main>
    );
  }

  return (
    <main
      className="container mx-auto px-4 py-10"
      data-ocid="album_detail.page"
    >
      {/* Back */}
      <Link
        to="/albums"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        data-ocid="album_detail.back_link"
      >
        <ArrowLeft className="w-4 h-4" />
        All Albums
      </Link>

      {/* Album Header */}
      <div className="album-header mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="album-header-title">{album.title}</h1>
              <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border text-muted-foreground">
                {album.isPublic ? (
                  <>
                    <Unlock className="w-3 h-3" /> Public
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" /> Private
                  </>
                )}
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

          {/* Owner controls */}
          {isOwner && (
            <div className="album-header-actions flex-wrap">
              {/* Visibility toggle */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary border border-border">
                <span className="text-xs text-muted-foreground">
                  {album.isPublic ? "Public" : "Private"}
                </span>
                <Switch
                  checked={album.isPublic}
                  onCheckedChange={handleToggleVisibility}
                  disabled={setVisibility.isPending}
                  data-ocid="album_detail.visibility_toggle"
                />
              </div>

              {/* Share link */}
              {album.isPublic && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyShareLink}
                  className="border-border"
                  data-ocid="album_detail.share_button"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-primary" />{" "}
                      Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5 mr-1.5" /> Share
                    </>
                  )}
                </Button>
              )}

              {/* Add photos */}
              <Button
                size="sm"
                onClick={() => setAddPhotosOpen(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="album_detail.add_photos_button"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Add Photos
              </Button>

              {/* Delete album */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmOpen(true)}
                className="border-destructive/40 text-destructive hover:bg-destructive/10"
                data-ocid="album_detail.delete_button"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Photos Grid */}
      {photosLoading ? (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          data-ocid="album_detail.loading_state"
        >
          {SKELETON_IDS.map((id) => (
            <Skeleton key={id} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      ) : !photos?.length ? (
        <div
          className="flex flex-col items-center justify-center py-20 gap-3 text-center"
          data-ocid="album_detail.empty_state"
        >
          <ImageIcon className="w-12 h-12 text-muted-foreground/30" />
          <h3 className="font-semibold text-foreground">No photos yet</h3>
          <p className="text-muted-foreground text-sm">
            {isOwner
              ? "Add photos to this album from your library."
              : "The owner hasn't added any photos yet."}
          </p>
          {isOwner && (
            <Button
              onClick={() => setAddPhotosOpen(true)}
              className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="album_detail.empty_add_button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Photos
            </Button>
          )}
        </div>
      ) : (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          data-ocid="album_detail.photo_grid"
        >
          {photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
              className="relative aspect-square rounded-lg overflow-hidden bg-secondary group"
              data-ocid={`album_detail.photo.${i + 1}`}
            >
              <img
                src={photo.blob.getDirectURL()}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-2.5">
                <span className="text-xs text-foreground font-medium truncate max-w-[calc(100%-2rem)]">
                  {photo.title}
                </span>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    disabled={removingId === photo.id}
                    className="p-1.5 rounded-full bg-destructive/80 hover:bg-destructive text-white transition-colors shrink-0"
                    aria-label="Remove from album"
                    data-ocid={`album_detail.remove_button.${i + 1}`}
                  >
                    {removingId === photo.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Photos Modal */}
      {isOwner && (
        <AddPhotosModal
          open={addPhotosOpen}
          onClose={() => setAddPhotosOpen(false)}
          albumId={albumId}
          existingPhotoIds={existingPhotoIds}
          userPhotos={userPhotos ?? []}
          isLoading={userPhotosLoading}
        />
      )}

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="delete_album.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">
              Delete Album
            </DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              "{album.title}"
            </span>
            ? This action cannot be undone. Your photos will not be deleted.
          </p>
          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setDeleteConfirmOpen(false)}
              data-ocid="delete_album.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteAlbum}
              disabled={deleteAlbum.isPending}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              data-ocid="delete_album.confirm_button"
            >
              {deleteAlbum.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Deleting…
                </>
              ) : (
                "Delete Album"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
