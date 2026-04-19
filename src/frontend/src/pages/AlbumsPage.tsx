import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useNavigate } from "@tanstack/react-router";
import { FolderOpen, ImageIcon, Lock, Plus, Unlock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateAlbum, useGetUserAlbums } from "../hooks/useQueries";

const SKELETON_IDS = ["a", "b", "c", "d", "e", "f"] as const;

function AlbumCardSkeleton({ id }: { id: string }) {
  return (
    <div key={id} className="album-card">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="album-card-content">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

interface CreateAlbumModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CreateAlbumModal({ open, onOpenChange }: CreateAlbumModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const createAlbum = useCreateAlbum();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const albumId = await createAlbum.mutateAsync({
        title: title.trim(),
        description: description.trim() || null,
      });
      toast.success("Album created!");
      setTitle("");
      setDescription("");
      onOpenChange(false);
      navigate({ to: "/albums/$albumId", params: { albumId } });
    } catch {
      toast.error("Failed to create album");
    }
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-card border-border"
        data-ocid="create_album.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            New Album
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Title <span className="text-primary">*</span>
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Desert Solace"
              className="bg-secondary border-border focus:border-primary"
              autoFocus
              data-ocid="create_album.input"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Description{" "}
              <span className="text-muted-foreground/50">(optional)</span>
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short description of this collection…"
              className="bg-secondary border-border focus:border-primary resize-none"
              rows={3}
              data-ocid="create_album.textarea"
            />
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              data-ocid="create_album.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || createAlbum.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="create_album.submit_button"
            >
              {createAlbum.isPending ? "Creating…" : "Create Album"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AlbumsPage() {
  const { identity } = useInternetIdentity();
  const owner = identity?.getPrincipal() ?? null;
  const { data: albums, isLoading } = useGetUserAlbums(owner);
  const [createOpen, setCreateOpen] = useState(false);

  const openCreate = () => setCreateOpen(true);

  return (
    <main className="container mx-auto px-4 py-10" data-ocid="albums.page">
      {/* Header */}
      <div className="album-header mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="album-header-title">My Albums</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Organise your photos into curated collections
            </p>
          </div>
          {identity && (
            <div className="album-header-actions">
              <Button
                onClick={openCreate}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="albums.create_button"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Album
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          data-ocid="albums.loading_state"
        >
          {SKELETON_IDS.map((id) => (
            <AlbumCardSkeleton key={id} id={id} />
          ))}
        </div>
      ) : !identity ? (
        <div
          className="flex flex-col items-center justify-center py-24 gap-4 text-center"
          data-ocid="albums.empty_state"
        >
          <FolderOpen className="w-14 h-14 text-muted-foreground/40" />
          <h2 className="text-xl font-semibold text-foreground">
            Sign in to view albums
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            Create and manage your photo albums after signing in.
          </p>
        </div>
      ) : !albums?.length ? (
        <div
          className="flex flex-col items-center justify-center py-24 gap-4 text-center"
          data-ocid="albums.empty_state"
        >
          <FolderOpen className="w-14 h-14 text-muted-foreground/40" />
          <h2 className="text-xl font-semibold text-foreground">
            No albums yet
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            Create your first album to start organising your photos.
          </p>
          <Button
            onClick={openCreate}
            className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="albums.empty_create_button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Album
          </Button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          data-ocid="albums.list"
        >
          {albums.map((album, i) => (
            <motion.div
              key={album.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05, ease: "easeOut" }}
            >
              <Link
                to="/albums/$albumId"
                params={{ albumId: album.id }}
                className="album-card block group"
                data-ocid={`albums.item.${i + 1}`}
              >
                {/* Thumbnail */}
                <div className="album-card-thumbnail">
                  <div className="w-full h-full flex items-center justify-center bg-secondary">
                    <ImageIcon className="w-10 h-10 text-muted-foreground/30 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="album-card-count">
                    {Number(album.photoCount)} photos
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                {/* Info */}
                <div className="album-card-content">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <h3 className="album-card-title flex-1 min-w-0 group-hover:text-primary transition-colors duration-200">
                      {album.title}
                    </h3>
                    {album.isPublic ? (
                      <Unlock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    )}
                  </div>
                  {album.description && (
                    <p className="album-card-meta line-clamp-2">
                      {album.description}
                    </p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      <CreateAlbumModal open={createOpen} onOpenChange={setCreateOpen} />
    </main>
  );
}
