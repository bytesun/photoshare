import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type AlbumId = Text;
  public type PhotoId = Text;

  public type AlbumMetadata = {
    id : AlbumId;
    owner : Principal;
    title : Text;
    description : ?Text;
    photoIds : [PhotoId];
    isPublic : Bool;
    shareToken : Text;
    createdAt : Int;
  };

  public type AlbumResponse = {
    id : AlbumId;
    owner : Principal;
    title : Text;
    description : ?Text;
    photoCount : Nat;
    coverPhotoId : ?PhotoId;
    isPublic : Bool;
    shareToken : Text;
    createdAt : Int;
  };

  public type PhotoInfo = {
    id : PhotoId;
    owner : Principal;
    title : Text;
    description : Text;
    blob : Storage.ExternalBlob;
    timestamp : Time.Time;
  };
};
