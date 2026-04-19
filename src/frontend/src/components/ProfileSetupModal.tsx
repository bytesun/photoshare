import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

interface ProfileSetupModalProps {
  open: boolean;
  onComplete: () => void;
}

export default function ProfileSetupModal({
  open,
  onComplete,
}: ProfileSetupModalProps) {
  const [displayName, setDisplayName] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        photoCount: 0n,
      });
      toast.success("Profile created!");
      onComplete();
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm" data-ocid="profile_setup.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Welcome to PhotoShare!
          </DialogTitle>
          <DialogDescription>
            Choose a display name to get started sharing your photos.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex Photography"
              autoFocus
              className="bg-secondary border-border"
              data-ocid="profile_setup.input"
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={!displayName.trim() || saveProfile.isPending}
              className="w-full bg-primary text-primary-foreground"
              data-ocid="profile_setup.submit_button"
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Let's Go!"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
