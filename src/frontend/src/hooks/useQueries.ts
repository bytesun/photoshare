import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AlbumResponse,
  type PhotoResponse,
  type UserProfile,
  createActor,
} from "../backend";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetPhotoFeed() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PhotoResponse[]>({
    queryKey: ["photoFeed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPhotoFeed();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPhoto(photoId: string | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PhotoResponse | null>({
    queryKey: ["photo", photoId],
    queryFn: async () => {
      if (!actor || !photoId) return null;
      return actor.getPhoto(photoId);
    },
    enabled: !!actor && !isFetching && !!photoId,
  });
}

export function useGetUserPhotos(user: Principal | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PhotoResponse[]>({
    queryKey: ["userPhotos", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return [];
      return actor.getUserPhotos(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

export function useGetUserProfile(user: Principal | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserProfile(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

export function useLikePhoto() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photoId: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.likePhoto(photoId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photoFeed"] });
      qc.invalidateQueries({ queryKey: ["photo"] });
    },
  });
}

export function useUnlikePhoto() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photoId: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.unlikePhoto(photoId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photoFeed"] });
      qc.invalidateQueries({ queryKey: ["photo"] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      photoId,
      text,
    }: { photoId: string; text: string }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addComment(photoId, text);
    },
    onSuccess: (_data, { photoId }) => {
      qc.invalidateQueries({ queryKey: ["photo", photoId] });
      qc.invalidateQueries({ queryKey: ["photoFeed"] });
    },
  });
}

export function useDeletePhoto() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photoId: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deletePhoto(photoId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photoFeed"] });
      qc.invalidateQueries({ queryKey: ["userPhotos"] });
    },
  });
}

export function useSaveProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ── Album hooks ──────────────────────────────────────────────────────────────

export function useGetUserAlbums(owner: Principal | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AlbumResponse[]>({
    queryKey: ["userAlbums", owner?.toString()],
    queryFn: async () => {
      if (!actor || !owner) return [];
      return actor.getUserAlbums(owner);
    },
    enabled: !!actor && !isFetching && !!owner,
  });
}

export function useGetAlbum(albumId: string | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AlbumResponse | null>({
    queryKey: ["album", albumId],
    queryFn: async () => {
      if (!actor || !albumId) return null;
      return actor.getAlbum(albumId);
    },
    enabled: !!actor && !isFetching && !!albumId,
  });
}

export function useGetAlbumByShareToken(token: string | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AlbumResponse | null>({
    queryKey: ["albumByToken", token],
    queryFn: async () => {
      if (!actor || !token) return null;
      return actor.getAlbumByShareToken(token);
    },
    // No actor guard — anonymous actor is created for unauthenticated visitors.
    // Only gate on token presence and actor being ready (not mid-fetch).
    enabled: !isFetching && !!token,
  });
}

export function useGetAlbumPhotos(albumId: string | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["albumPhotos", albumId],
    queryFn: async () => {
      if (!actor || !albumId) return [];
      return actor.getAlbumPhotos(albumId);
    },
    enabled: !!actor && !isFetching && !!albumId,
  });
}

export function useCreateAlbum() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
    }: { title: string; description: string | null }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createAlbum(title, description);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userAlbums"] });
    },
  });
}

export function useUpdateAlbum() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      albumId,
      title,
      description,
    }: { albumId: string; title: string; description: string | null }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateAlbum(albumId, title, description);
    },
    onSuccess: (_data, { albumId }) => {
      qc.invalidateQueries({ queryKey: ["album", albumId] });
      qc.invalidateQueries({ queryKey: ["userAlbums"] });
    },
  });
}

export function useDeleteAlbum() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (albumId: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteAlbum(albumId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userAlbums"] });
    },
  });
}

export function useAddPhotoToAlbum() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      albumId,
      photoId,
    }: { albumId: string; photoId: string }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addPhotoToAlbum(albumId, photoId);
    },
    onSuccess: (_data, { albumId }) => {
      qc.invalidateQueries({ queryKey: ["albumPhotos", albumId] });
      qc.invalidateQueries({ queryKey: ["album", albumId] });
    },
  });
}

export function useRemovePhotoFromAlbum() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      albumId,
      photoId,
    }: { albumId: string; photoId: string }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.removePhotoFromAlbum(albumId, photoId);
    },
    onSuccess: (_data, { albumId }) => {
      qc.invalidateQueries({ queryKey: ["albumPhotos", albumId] });
      qc.invalidateQueries({ queryKey: ["album", albumId] });
    },
  });
}

export function useSetAlbumVisibility() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      albumId,
      isPublic,
    }: { albumId: string; isPublic: boolean }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.setAlbumVisibility(albumId, isPublic);
    },
    onSuccess: (_data, { albumId }) => {
      qc.invalidateQueries({ queryKey: ["album", albumId] });
      qc.invalidateQueries({ queryKey: ["userAlbums"] });
    },
  });
}
