import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Camera, Edit2, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PhotoResponse } from "../backend";
import PhotoCard from "../components/PhotoCard";
import PhotoDetailModal from "../components/PhotoDetailModal";
import {
  useGetCallerUserProfile,
  useGetUserPhotos,
  useGetUserProfile,
  useSaveProfile,
} from "../hooks/useQueries";

export default function ProfilePage() {
  const { principal } = useParams({ from: "/profile/$principal" });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [newName, setNewName] = useState("");

  let principalObj: Principal | null = null;
  try {
    principalObj = Principal.fromText(principal);
  } catch {
    principalObj = null;
  }

  const { data: profile, isLoading: profileLoading } =
    useGetUserProfile(principalObj);
  const { data: photos, isLoading: photosLoading } =
    useGetUserPhotos(principalObj);
  const { data: callerProfile } = useGetCallerUserProfile();
  const saveProfile = useSaveProfile();

  const isOwnProfile = identity?.getPrincipal().toString() === principal;
  const displayName = profile?.displayName || `${principal.slice(0, 12)}...`;
  const avatarInitial = displayName[0]?.toUpperCase() || "?";

  const openEdit = () => {
    setNewName(profile?.displayName || "");
    setEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const currentCount = callerProfile?.photoCount ?? 0n;
      await saveProfile.mutateAsync({
        displayName: newName.trim(),
        photoCount: currentCount,
      });
      toast.success("Profile updated!");
      setEditOpen(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10"
      >
        <Avatar className="w-20 h-20 border-4 border-primary/20">
          <AvatarFallback className="bg-primary/10 text-primary text-3xl font-bold">
            {avatarInitial}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-foreground">
              {displayName}
            </h1>
            {isOwnProfile && (
              <button
                type="button"
                onClick={openEdit}
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                data-ocid="profile.edit_button"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1 font-mono">
            {principal.slice(0, 24)}...
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {photos?.length ?? 0} photo{photos?.length !== 1 ? "s" : ""}
          </p>
        </div>
      </motion.div>

      {(profileLoading || photosLoading) && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="profile.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {!photosLoading && photos && photos.length === 0 && (
        <div className="text-center py-20" data-ocid="profile.empty_state">
          <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {isOwnProfile
              ? "You haven't shared any photos yet."
              : "No photos shared yet."}
          </p>
          {isOwnProfile && (
            <Button
              onClick={() => navigate({ to: "/upload" })}
              className="mt-4 bg-primary text-primary-foreground"
              data-ocid="profile.primary_button"
            >
              Upload Your First Photo
            </Button>
          )}
        </div>
      )}

      {photos && photos.length > 0 && (
        <div className="photo-grid">
          {photos.map((photo: PhotoResponse, i: number) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              displayName={displayName}
              onOpen={(p) => setSelectedPhotoId(p.id)}
              onAvatarClick={(p) =>
                navigate({
                  to: "/profile/$principal",
                  params: { principal: p },
                })
              }
              index={i}
            />
          ))}
        </div>
      )}

      <PhotoDetailModal
        photoId={selectedPhotoId}
        onClose={() => setSelectedPhotoId(null)}
        onProfileClick={(p) => {
          setSelectedPhotoId(null);
          navigate({ to: "/profile/$principal", params: { principal: p } });
        }}
        ownerName={displayName}
      />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent data-ocid="edit_profile.dialog">
          <DialogHeader>
            <DialogTitle className="font-display">Edit Profile</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Your display name"
                className="bg-secondary border-border"
                data-ocid="edit_profile.input"
              />
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditOpen(false)}
                data-ocid="edit_profile.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!newName.trim() || saveProfile.isPending}
                className="bg-primary text-primary-foreground"
                data-ocid="edit_profile.save_button"
              >
                {saveProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
