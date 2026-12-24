import React from "react";
import { Play } from "lucide-react";

const SongCard = ({ photo, name, link, isActive, onSelectSong }) => {
  const handlePlay = () => onSelectSong?.(link, name);

  return (
    <div
      className={`media-card song-card ${isActive ? "is-active" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={Boolean(isActive)}
      onClick={handlePlay}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePlay();
        }
      }}
    >
      <img className="media-card__art" src={photo} alt={name} loading="lazy" />
      <div className="media-card__caption">{name}</div>
      {isActive ? (
        <span className="song-card__badge" aria-hidden="true">
          <Play size={13} fill="currentColor" />
        </span>
      ) : null}
    </div>
  );
};

export default SongCard;
