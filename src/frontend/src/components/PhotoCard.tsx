import { Heart, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import type { PhotoResponse } from "../backend";
import { formatRelativeTime } from "../utils/time";

interface PhotoCardProps {
  photo: PhotoResponse;
  displayName: string;
  onOpen: (photo: PhotoResponse) => void;
  onAvatarClick: (principal: string) => void;
  index: number;
}

export default function PhotoCard({
  photo,
  displayName,
  onOpen,
  onAvatarClick,
  index,
}: PhotoCardProps) {
  const initial = displayName[0]?.toUpperCase() || "?";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: "easeOut" }}
      className="photo-grid-item group cursor-pointer"
      onClick={() => onOpen(photo)}
      data-ocid={`feed.item.${index + 1}`}
    >
      <div className="relative overflow-hidden rounded-lg bg-secondary shadow-photo hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)] transition-all duration-300">
        <img
          src={photo.blob.getDirectURL()}
          alt={photo.title}
          className="w-full object-cover block group-hover:scale-[1.02] transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <p className="text-sm font-semibold text-foreground truncate mb-1">
            {photo.title}
          </p>
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onAvatarClick(photo.owner.toString());
              }}
              data-ocid={`feed.item.${index + 1}.link`}
            >
              <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
                {initial}
              </span>
              <span className="truncate max-w-[80px]">{displayName}</span>
            </button>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Heart className="w-3.5 h-3.5" />
                {photo.likeCount.toString()}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageCircle className="w-3.5 h-3.5" />
                {photo.comments.length}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatRelativeTime(photo.timestamp)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
