import hiddenPhoto from "../../assets/no-profile-picture-icon.webp";
import "./profileAvatar.css";

export default function ProfileAvatar({
  src,
  isOnline,
  alt = "Foto de perfil",
  className = "",
  imageClassName = "",
  loading,
  onClick
}) {
  const statusLabel = isOnline ? "Online" : "Offline";

  return (
    <span
      className={`profile-avatar ${className}`.trim()}
      onClick={onClick}
    >
      <img
        src={src || hiddenPhoto}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = hiddenPhoto;
        }}
        className={`profile-avatar__image ${imageClassName}`.trim()}
      />
      <span
        className={`profile-avatar__status ${isOnline ? "profile-avatar__status--online" : ""}`}
        title={statusLabel}
        aria-label={statusLabel}
      />
    </span>
  );
}
