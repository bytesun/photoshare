import type { Principal } from "@icp-sdk/core/principal";
import type { AlbumId, AlbumResponse, PhotoId } from "../backend";

export type { AlbumId, AlbumResponse };

export interface CreateAlbumInput {
  title: string;
  description: string | null;
}

export interface UpdateAlbumInput {
  albumId: AlbumId;
  title: string;
  description: string | null;
}

export interface AlbumPhotoInput {
  albumId: AlbumId;
  photoId: PhotoId;
}

export interface SetAlbumVisibilityInput {
  albumId: AlbumId;
  isPublic: boolean;
}

export interface UserAlbumsParams {
  owner: Principal;
}
