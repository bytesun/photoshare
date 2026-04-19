import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, createActor } from "../backend";

export default function UploadPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLButtonElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped?.type.startsWith("image/")) {
        handleFile(dropped);
      } else {
        toast.error("Please drop an image file");
      }
    },
    [handleFile],
  );

  const clearFile = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setProgress(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !actor) return;

    setUploading(true);
    setProgress(0);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setProgress(pct);
      });
      await actor.uploadPhoto(title.trim(), description.trim(), blob);
      setDone(true);
      qc.invalidateQueries({ queryKey: ["photoFeed"] });
      toast.success("Photo uploaded!");
      setTimeout(() => navigate({ to: "/" }), 1200);
    } catch (err) {
      toast.error("Upload failed. Please try again.");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-24 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-display text-3xl font-bold text-foreground mb-3">
          Sign in to Upload
        </h1>
        <p className="text-muted-foreground mb-8">
          You need to be signed in to share your photos.
        </p>
        <Button
          onClick={login}
          className="bg-primary text-primary-foreground"
          data-ocid="upload.login.button"
        >
          Sign In
        </Button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">
          Share a <span className="text-primary">Moment</span>
        </h1>
        <p className="text-muted-foreground mb-8">
          Upload a photo and let the world see it.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {!preview ? (
            <>
              <button
                type="button"
                ref={dropZoneRef}
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full border-2 border-dashed rounded-xl h-60 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-secondary/50"
                }`}
                data-ocid="upload.dropzone"
              >
                <ImagePlus className="w-10 h-10 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Drop image here or click to browse
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, WEBP up to 50MB
                </p>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
                data-ocid="upload.upload_button"
              />
            </>
          ) : (
            <div className="relative rounded-xl overflow-hidden">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-80 object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={clearFile}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/80 flex items-center justify-center hover:bg-background transition-colors"
                data-ocid="upload.close_button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {uploading && (
            <div className="space-y-1" data-ocid="upload.loading_state">
              <p className="text-sm text-muted-foreground">
                Uploading... {progress}%
              </p>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {done && (
            <div
              className="flex items-center gap-2 text-sm text-primary"
              data-ocid="upload.success_state"
            >
              <CheckCircle className="w-4 h-4" /> Upload complete!
              Redirecting...
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your photo a title..."
              required
              className="bg-secondary border-border"
              data-ocid="upload.input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell the story behind this photo..."
              rows={3}
              className="bg-secondary border-border resize-none"
              data-ocid="upload.textarea"
            />
          </div>

          <Button
            type="submit"
            disabled={!file || !title.trim() || uploading || done}
            className="w-full bg-primary text-primary-foreground h-12 text-base font-semibold"
            data-ocid="upload.submit_button"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 mr-2" />
                Share Photo
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </main>
  );
}
