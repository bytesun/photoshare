import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Storage "mo:caffeineai-object-storage/Storage";
import AlbumTypes "types/albums";
import AlbumMixin "mixins/albums-api";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  //---------------------------------------------------------------------------
  // Custom Types, Comparison Functions and Data Structures
  //---------------------------------------------------------------------------

  type PhotoId = Text;
  type CommentId = Text;

  type PhotoResponse = {
    id : PhotoId;
    owner : Principal;
    title : Text;
    description : Text;
    blob : Storage.ExternalBlob;
    timestamp : Time.Time;
    likeCount : Nat;
    comments : [CommentResponse];
  };

  type PhotoMetadata = {
    id : PhotoId;
    owner : Principal;
    title : Text;
    description : Text;
    blob : Storage.ExternalBlob;
    timestamp : Time.Time;
  };

  type Comment = {
    author : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  type CommentResponse = {
    commentId : CommentId;
    author : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  public type UserProfile = {
    displayName : Text;
    photoCount : Nat;
  };

  module PhotoMetadata {
    public func compare(photo1 : PhotoMetadata, photo2 : PhotoMetadata) : Order.Order {
      Text.compare(photo1.id, photo2.id);
    };

    public func compareByTimestamp(photo1 : PhotoMetadata, photo2 : PhotoMetadata) : Order.Order {
      if (photo1.timestamp < photo2.timestamp) { #greater } else if (photo1.timestamp > photo2.timestamp) {
        #less;
      } else { #equal };
    };
  };

  //---------------------------------------------------------------------------
  // Persistent Data Structures
  //---------------------------------------------------------------------------

  let photos = Map.empty<PhotoId, PhotoMetadata>();
  let photoLikes = Map.empty<PhotoId, Set.Set<Principal>>();
  let comments = Map.empty<PhotoId, Map.Map<CommentId, Comment>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let albums = Map.empty<AlbumTypes.AlbumId, AlbumTypes.AlbumMetadata>();
  include AlbumMixin(albums, photos);

  //---------------------------------------------------------------------------
  // User Profile Functions
  //---------------------------------------------------------------------------

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //---------------------------------------------------------------------------
  // Query Functions
  //---------------------------------------------------------------------------

  public query ({ caller }) func getPhoto(photoId : PhotoId) : async ?PhotoResponse {
    let photo = switch (photos.get(photoId)) {
      case (null) { return null };
      case (?photo) { photo };
    };

    let likes = switch (photoLikes.get(photoId)) {
      case (null) { Set.empty<Principal>() };
      case (?likes) { likes };
    };

    let photoComments = getCommentsMapForPhoto(photoId);

    ?{
      id = photo.id;
      owner = photo.owner;
      title = photo.title;
      description = photo.description;
      blob = photo.blob;
      timestamp = photo.timestamp;
      likeCount = likes.size();
      comments = photoComments.values().toArray().map(
        func(comment) {
          {
            commentId = "";
            author = comment.author;
            timestamp = comment.timestamp;
            text = comment.text;
          };
        }
      );
    };
  };

  public query ({ caller }) func getPhotoFeed() : async [PhotoResponse] {
    photos.values().toArray().sort(PhotoMetadata.compareByTimestamp).map(
      func(photo) {
        let commentsList = getCommentsForPhoto(photo.id);
        {
          id = photo.id;
          owner = photo.owner;
          title = photo.title;
          description = photo.description;
          blob = photo.blob;
          timestamp = photo.timestamp;
          likeCount = getLikesCount(photo.id);
          comments = commentsList;
        };
      }
    );
  };

  public query ({ caller }) func getUserPhotos(user : Principal) : async [PhotoResponse] {
    photos.values().toArray().filter(
      func(photo) { photo.owner == user }
    ).sort(
      PhotoMetadata.compareByTimestamp
    ).map(
      func(photo) {
        {
          id = photo.id;
          owner = photo.owner;
          title = photo.title;
          description = photo.description;
          blob = photo.blob;
          timestamp = photo.timestamp;
          likeCount = getLikesCount(photo.id);
          comments = getCommentsForPhoto(photo.id);
        };
      }
    );
  };

  //---------------------------------------------------------------------------
  // Shared Functions
  //---------------------------------------------------------------------------

  public shared ({ caller }) func uploadPhoto(title : Text, description : Text, blob : Storage.ExternalBlob) : async PhotoId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload photos");
    };

    if (title.size() == 0) { Runtime.trap("Title cannot be empty") };
    if (description.size() > 1000) { Runtime.trap("Description cannot exceed 1000 characters") };

    let photoId = generatePhotoId();
    let photo = {
      id = photoId;
      owner = caller;
      title;
      description;
      blob;
      timestamp = Time.now();
    };

    photos.add(photoId, photo);
    if (userProfiles.containsKey(caller)) {
      let oldCount = switch (userProfiles.get(caller)) {
        case (null) { 0 };
        case (?userStats) { userStats.photoCount };
      };
      userProfiles.add(
        caller,
        {
          displayName = switch (userProfiles.get(caller)) {
            case (null) { "Anonymous" };
            case (?userStats) { userStats.displayName };
          };
          photoCount = oldCount + 1;
        },
      );
    } else {
      userProfiles.add(caller, { displayName = getDefaultDisplayName(); photoCount = 1 });
    };
    photoId;
  };

  public shared ({ caller }) func deletePhoto(photoId : PhotoId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete photos");
    };

    let photo = switch (photos.get(photoId)) {
      case (null) { Runtime.trap("Photo does not exist") };
      case (?photo) { photo };
    };

    if (photo.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only delete your own photos");
    };

    photos.remove(photoId);
    photoLikes.remove(photoId);
    comments.remove(photoId);

    if (userProfiles.containsKey(caller)) {
      let oldCount = switch (userProfiles.get(caller)) {
        case (null) { 0 };
        case (?userStats) { userStats.photoCount };
      };
      let newCount = if (oldCount > 0) { oldCount - 1 } else { 0 };
      userProfiles.add(
        caller,
        {
          displayName = switch (userProfiles.get(caller)) {
            case (null) { "Anonymous" };
            case (?userStats) { userStats.displayName };
          };
          photoCount = newCount;
        },
      );
    };
  };

  public shared ({ caller }) func likePhoto(photoId : PhotoId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like photos");
    };

    let photo = switch (photos.get(photoId)) {
      case (null) { Runtime.trap("Photo does not exist") };
      case (?photo) { photo };
    };

    let currentLikes = switch (photoLikes.get(photoId)) {
      case (null) { Set.empty<Principal>() };
      case (?likes) { likes };
    };

    if (currentLikes.contains(caller)) { Runtime.trap("You have already liked this photo") };
    currentLikes.add(caller);
    photoLikes.add(photoId, currentLikes);
  };

  public shared ({ caller }) func unlikePhoto(photoId : PhotoId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike photos");
    };

    switch (photos.get(photoId)) {
      case (null) { Runtime.trap("Photo does not exist") };
      case (_) {};
    };

    let currentLikes = switch (photoLikes.get(photoId)) {
      case (null) { Set.empty<Principal>() };
      case (?likes) { likes };
    };

    if (not currentLikes.contains(caller)) { Runtime.trap("You have not liked this photo") };
    currentLikes.remove(caller);
    let newCount = currentLikes.size();
    if (newCount == 0) { photoLikes.remove(photoId) } else {
      photoLikes.add(photoId, currentLikes);
    };
  };

  public shared ({ caller }) func addComment(photoId : PhotoId, text : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };

    switch (photos.get(photoId)) {
      case (null) { Runtime.trap("Photo does not exist") };
      case (_) {};
    };
    let commentId = generateCommentId();
    let comment = {
      author = caller;
      text;
      timestamp = Time.now();
    };
    updateCommentsForPhoto(photoId, commentId, comment);
    commentId;
  };

  //---------------------------------------------------------------------------
  // Internal Functions
  //---------------------------------------------------------------------------

  func getLikesCount(photoId : PhotoId) : Nat {
    switch (photoLikes.get(photoId)) {
      case (null) { 0 };
      case (?likes) { likes.size() };
    };
  };

  func generatePhotoId() : PhotoId {
    Time.now().toText();
  };

  func generateCommentId() : CommentId {
    Time.now().toText();
  };

  func getDefaultDisplayName() : Text {
    "Anonymous";
  };

  func getCommentsMapForPhoto(photoId : PhotoId) : Map.Map<CommentId, Comment> {
    switch (comments.get(photoId)) {
      case (null) {
        let commentMap = Map.empty<CommentId, Comment>();
        comments.add(photoId, commentMap);
        commentMap;
      };
      case (?commentMap) { commentMap };
    };
  };

  func getCommentsForPhoto(photoId : PhotoId) : [CommentResponse] {
    switch (comments.get(photoId)) {
      case (null) { [] };
      case (?commentMap) {
        commentMap.values().toArray().map(
          func(comment) {
            {
              commentId = "";
              author = comment.author;
              timestamp = comment.timestamp;
              text = comment.text;
            };
          }
        );
      };
    };
  };

  func updateCommentsForPhoto(photoId : PhotoId, commentId : CommentId, comment : Comment) {
    let currentComments = switch (comments.get(photoId)) {
      case (null) { Map.empty<CommentId, Comment>() };
      case (?comments) { comments };
    };
    currentComments.add(commentId, comment);
    comments.add(photoId, currentComments);
  };
};
