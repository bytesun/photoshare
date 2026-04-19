import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PhotoResponse {
    id: PhotoId;
    title: string;
    likeCount: bigint;
    owner: Principal;
    blob: ExternalBlob;
    description: string;
    timestamp: Time;
    comments: Array<CommentResponse>;
}
export type CommentId = string;
export type Time = bigint;
export type PhotoId = string;
export interface AlbumResponse {
    id: AlbumId;
    title: string;
    owner: Principal;
    createdAt: bigint;
    shareToken: string;
    description?: string;
    coverPhotoId?: PhotoId;
    photoCount: bigint;
    isPublic: boolean;
}
export interface CommentResponse {
    commentId: CommentId;
    text: string;
    author: Principal;
    timestamp: Time;
}
export interface PhotoInfo {
    id: PhotoId;
    title: string;
    owner: Principal;
    blob: ExternalBlob;
    description: string;
    timestamp: Time;
}
export type AlbumId = string;
export interface UserProfile {
    displayName: string;
    photoCount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(photoId: PhotoId, text: string): Promise<CommentId>;
    addPhotoToAlbum(albumId: AlbumId, photoId: PhotoId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAlbum(title: string, description: string | null): Promise<AlbumId>;
    deleteAlbum(albumId: AlbumId): Promise<void>;
    deletePhoto(photoId: PhotoId): Promise<void>;
    getAlbum(albumId: AlbumId): Promise<AlbumResponse | null>;
    getAlbumByShareToken(token: string): Promise<AlbumResponse | null>;
    getAlbumPhotos(albumId: AlbumId): Promise<Array<PhotoInfo>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPhoto(photoId: PhotoId): Promise<PhotoResponse | null>;
    getPhotoFeed(): Promise<Array<PhotoResponse>>;
    getUserAlbums(owner: Principal): Promise<Array<AlbumResponse>>;
    getUserPhotos(user: Principal): Promise<Array<PhotoResponse>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    likePhoto(photoId: PhotoId): Promise<void>;
    removePhotoFromAlbum(albumId: AlbumId, photoId: PhotoId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setAlbumVisibility(albumId: AlbumId, isPublic: boolean): Promise<void>;
    unlikePhoto(photoId: PhotoId): Promise<void>;
    updateAlbum(albumId: AlbumId, title: string, description: string | null): Promise<void>;
    uploadPhoto(title: string, description: string, blob: ExternalBlob): Promise<PhotoId>;
}
