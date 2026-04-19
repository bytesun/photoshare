import AlbumLib "../lib/albums";
import AlbumTypes "../types/albums";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "mo:caffeineai-object-storage/Storage";
import Time "mo:core/Time";

mixin (
  albums : Map.Map<AlbumTypes.AlbumId, AlbumTypes.AlbumMetadata>,
  photos : Map.Map<Text, { id : Text; owner : Principal; title : Text; description : Text; blob : Storage.ExternalBlob; timestamp : Time.Time }>,
) {
  public shared ({ caller }) func createAlbum(title : Text, description : ?Text) : async AlbumTypes.AlbumId {
    AlbumLib.createAlbum(albums, caller, title, description);
  };

  public shared ({ caller }) func updateAlbum(albumId : AlbumTypes.AlbumId, title : Text, description : ?Text) : async () {
    AlbumLib.updateAlbum(albums, caller, albumId, title, description);
  };

  public shared ({ caller }) func deleteAlbum(albumId : AlbumTypes.AlbumId) : async () {
    AlbumLib.deleteAlbum(albums, caller, albumId);
  };

  public query ({ caller }) func getAlbum(albumId : AlbumTypes.AlbumId) : async ?AlbumTypes.AlbumResponse {
    AlbumLib.getAlbum(albums, caller, albumId);
  };

  public query ({ caller }) func getAlbumByShareToken(token : Text) : async ?AlbumTypes.AlbumResponse {
    AlbumLib.getAlbumByShareToken(albums, token);
  };

  public query ({ caller }) func getUserAlbums(owner : Principal) : async [AlbumTypes.AlbumResponse] {
    AlbumLib.getUserAlbums(albums, caller, owner);
  };

  public shared ({ caller }) func addPhotoToAlbum(albumId : AlbumTypes.AlbumId, photoId : AlbumTypes.PhotoId) : async () {
    if (photos.get(photoId) == null) { Runtime.trap("Photo does not exist") };
    AlbumLib.addPhotoToAlbum(albums, caller, albumId, photoId);
  };

  public shared ({ caller }) func removePhotoFromAlbum(albumId : AlbumTypes.AlbumId, photoId : AlbumTypes.PhotoId) : async () {
    AlbumLib.removePhotoFromAlbum(albums, caller, albumId, photoId);
  };

  public query ({ caller }) func getAlbumPhotos(albumId : AlbumTypes.AlbumId) : async [AlbumTypes.PhotoInfo] {
    let photoIds = AlbumLib.getAlbumPhotoIds(albums, caller, albumId);
    photoIds.filterMap<AlbumTypes.PhotoId, AlbumTypes.PhotoInfo>(
      func(pid) {
        switch (photos.get(pid)) {
          case (null) { null };
          case (?p) {
            ?({
              id = p.id;
              owner = p.owner;
              title = p.title;
              description = p.description;
              blob = p.blob;
              timestamp = p.timestamp;
            } : AlbumTypes.PhotoInfo);
          };
        }
      }
    );
  };

  public shared ({ caller }) func setAlbumVisibility(albumId : AlbumTypes.AlbumId, isPublic : Bool) : async () {
    AlbumLib.setAlbumVisibility(albums, caller, albumId, isPublic);
  };
};
