import React from "react";

const MovieCard = ({ photo, link, name }) => {
  const openLink = () => window.open(link, "_blank", "noopener,noreferrer");

  return (
    <div className="MovieCardContainer">
      <div className="media-card" role="button" tabIndex={0} onClick={openLink} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openLink()}>
        <img className="media-card__art" src={photo} alt={name} />
        <div className="media-card__caption">{name}</div>
      </div>
    </div>
  );
};

export default MovieCard;
