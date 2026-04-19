import Types "../types/albums";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  public type AlbumId = Types.AlbumId;
  public type PhotoId = Types.PhotoId;
  public type AlbumMetadata = Types.AlbumMetadata;
  public type AlbumResponse = Types.AlbumResponse;
  public type PhotoInfo = Types.PhotoInfo;

  public func createAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    owner : Principal,
    title : Text,
    description : ?Text,
  ) : AlbumId {
    let now = Time.now();
    let albumId = owner.toText() # "-" # now.toText();
    let shareToken = albumId # "-tok";
    let album : AlbumMetadata = {
      id = albumId;
      owner;
      title;
      description;
      photoIds = [];
      isPublic = false;
      shareToken;
      createdAt = now;
    };
    albums.add(albumId, album);
    albumId;
  };

  public func updateAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
    title : Text,
    description : ?Text,
  ) {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller) { Runtime.trap("Unauthorized: only owner can update album") };
    albums.add(albumId, { album with title; description });
  };

  public func deleteAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
  ) {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller) { Runtime.trap("Unauthorized: only owner can delete album") };
    albums.remove(albumId);
  };

  public func getAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
  ) : ?AlbumResponse {
    switch (albums.get(albumId)) {
      case (null) { null };
      case (?album) {
        if (album.owner == caller or album.isPublic) {
          ?toResponse(album);
        } else {
          null;
        };
      };
    };
  };

  public func getAlbumByShareToken(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    token : Text,
  ) : ?AlbumResponse {
    let found = albums.values().find(func(a : AlbumMetadata) : Bool {
      a.shareToken == token and a.isPublic
    });
    switch (found) {
      case (null) { null };
      case (?album) { ?toResponse(album) };
    };
  };

  public func getUserAlbums(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    owner : Principal,
  ) : [AlbumResponse] {
    let isOwner = caller == owner;
    let filtered = albums.values().filter(func(a : AlbumMetadata) : Bool {
      a.owner == owner and (isOwner or a.isPublic)
    });
    filtered.map(func(a : AlbumMetadata) : AlbumResponse { toResponse(a) }).toArray();
  };

  public func addPhotoToAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
    photoId : PhotoId,
  ) {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller) { Runtime.trap("Unauthorized: only owner can add photos") };
    if (album.photoIds.find<PhotoId>(func(id) { id == photoId }) != null) {
      Runtime.trap("Photo already in album");
    };
    let newPhotoIds = album.photoIds.concat([photoId]);
    albums.add(albumId, { album with photoIds = newPhotoIds });
  };

  public func removePhotoFromAlbum(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
    photoId : PhotoId,
  ) {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller) { Runtime.trap("Unauthorized: only owner can remove photos") };
    let newPhotoIds = album.photoIds.filter(func(id) { id != photoId });
    albums.add(albumId, { album with photoIds = newPhotoIds });
  };

  public func setAlbumVisibility(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
    isPublic : Bool,
  ) {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller) { Runtime.trap("Unauthorized: only owner can change visibility") };
    albums.add(albumId, { album with isPublic });
  };

  public func getAlbumPhotoIds(
    albums : Map.Map<AlbumId, AlbumMetadata>,
    caller : Principal,
    albumId : AlbumId,
  ) : [PhotoId] {
    let album = switch (albums.get(albumId)) {
      case (null) { Runtime.trap("Album not found") };
      case (?a) { a };
    };
    if (album.owner != caller and not album.isPublic) {
      Runtime.trap("Unauthorized: album is private");
    };
    album.photoIds;
  };

  public func toResponse(album : AlbumMetadata) : AlbumResponse {
    let coverPhotoId : ?PhotoId = if (album.photoIds.size() > 0) {
      ?album.photoIds[0];
    } else {
      null;
    };
    {
      id = album.id;
      owner = album.owner;
      title = album.title;
      description = album.description;
      photoCount = album.photoIds.size();
      coverPhotoId;
      isPublic = album.isPublic;
      shareToken = album.shareToken;
      createdAt = album.createdAt;
    };
  };
};
