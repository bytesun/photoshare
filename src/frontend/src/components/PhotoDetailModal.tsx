import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Heart, Loader2, Send, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { PhotoResponse } from "../backend";
import {
  useAddComment,
  useDeletePhoto,
  useGetPhoto,
  useLikePhoto,
  useUnlikePhoto,
} from "../hooks/useQueries";
import { formatDate, formatRelativeTime } from "../utils/time";

interface PhotoDetailModalProps {
  photoId: string | null;
  onClose: () => void;
  onProfileClick: (principal: string) => void;
  ownerName: string;
}

export default function PhotoDetailModal({
  photoId,
  onClose,
  onProfileClick,
  ownerName,
}: PhotoDetailModalProps) {
  const { data: photo, isLoading } = useGetPhoto(photoId);
  const { identity } = useInternetIdentity();
  const [commentText, setCommentText] = useState("");
  const likeMutation = useLikePhoto();
  const unlikeMutation = useUnlikePhoto();
  const addCommentMutation = useAddComment();
  const deleteMutation = useDeletePhoto();

  const isAuthenticated = !!identity;
  const isOwner =
    photo && identity
      ? photo.owner.toString() === identity.getPrincipal().toString()
      : false;

  const handleLikeToggle = async () => {
    if (!photo || !isAuthenticated) {
      toast.error("Please sign in to like photos");
      return;
    }
    try {
      await likeMutation.mutateAsync(photo.id);
    } catch {
      try {
        await unlikeMutation.mutateAsync(photo.id);
      } catch {
        toast.error("Failed to update like");
      }
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to comment");
      return;
    }
    try {
      await addCommentMutation.mutateAsync({
        photoId: photo!.id,
        text: commentText.trim(),
      });
      setCommentText("");
      toast.success("Comment added");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  const handleDelete = async () => {
    if (!photo) return;
    try {
      await deleteMutation.mutateAsync(photo.id);
      toast.success("Photo deleted");
      onClose();
    } catch {
      toast.error("Failed to delete photo");
    }
  };

  return (
    <Dialog open={!!photoId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-4xl w-full p-0 overflow-hidden bg-card border-border"
        data-ocid="photo.dialog"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-background/80 text-foreground hover:bg-secondary transition-colors"
          data-ocid="photo.close_button"
        >
          <X className="w-4 h-4" />
        </button>

        {isLoading && (
          <div
            className="flex items-center justify-center h-96"
            data-ocid="photo.loading_state"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!isLoading && photo && (
          <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
            <div className="md:flex-1 bg-background flex items-center justify-center min-h-48 md:min-h-0">
              <img
                src={photo.blob.getDirectURL()}
                alt={photo.title}
                className="w-full h-full object-contain max-h-[50vh] md:max-h-[85vh]"
              />
            </div>

            <div className="md:w-80 flex flex-col border-l border-border">
              <div className="p-4 border-b border-border">
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => onProfileClick(photo.owner.toString())}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                    data-ocid="photo.profile.link"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                        {ownerName[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-foreground">
                      {ownerName}
                    </span>
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleteMutation.isPending}
                      className="ml-auto p-1.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
                      data-ocid="photo.delete_button"
                    >
                      {deleteMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  {photo.title}
                </h2>
                {photo.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {photo.description}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {formatDate(photo.timestamp)}
                </p>
              </div>

              <ScrollArea className="flex-1 p-4">
                {photo.comments.length === 0 ? (
                  <p
                    className="text-sm text-muted-foreground text-center py-6"
                    data-ocid="comments.empty_state"
                  >
                    No comments yet. Be the first!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {photo.comments.map((comment, i) => (
                      <div
                        key={comment.commentId}
                        className="flex gap-2"
                        data-ocid={`comments.item.${i + 1}`}
                      >
                        <Avatar className="w-6 h-6 flex-shrink-0">
                          <AvatarFallback className="bg-secondary text-foreground text-[10px] font-bold">
                            {comment.author
                              .toString()
                              .slice(0, 1)
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">
                            {comment.author.toString().slice(0, 12)}...
                          </p>
                          <p className="text-sm text-foreground/90 mt-0.5">
                            {comment.text}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatRelativeTime(comment.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              <div className="p-4 border-t border-border">
                <div className="flex items-center gap-3 mb-3">
                  <button
                    type="button"
                    onClick={handleLikeToggle}
                    disabled={
                      likeMutation.isPending || unlikeMutation.isPending
                    }
                    className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                    data-ocid="photo.toggle"
                  >
                    <Heart className="w-5 h-5" />
                    <span>{photo.likeCount.toString()}</span>
                  </button>
                </div>
                {isAuthenticated && (
                  <div className="flex gap-2">
                    <Textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 min-h-0 h-9 resize-none text-sm py-2 bg-secondary border-border"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleAddComment();
                        }
                      }}
                      data-ocid="comment.textarea"
                    />
                    <Button
                      size="sm"
                      onClick={handleAddComment}
                      disabled={
                        addCommentMutation.isPending || !commentText.trim()
                      }
                      className="bg-primary text-primary-foreground h-9"
                      data-ocid="comment.submit_button"
                    >
                      {addCommentMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
