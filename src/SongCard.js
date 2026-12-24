import { logEvent } from "firebase/analytics";
import React from "react";
import { analytics, getAnalyticsInstance } from "./firebase";
import moment from "moment";

const SongCard = ({ photo, name, link, setSongPlayLink, setNowPlaying }) => {
  const handlePlay = () => {
    setSongPlayLink(link);
    setNowPlaying(name);
    const instance = analytics || getAnalyticsInstance();
    if (instance) {
      logEvent(instance, "song_play", {
        song_name: name,
        timestamp: moment().format("YYYY-MM-DD HH:mm:ss"),
        category: "song",
      });
    }
  };

  return (
    <div
      className="media-card"
      role="button"
      tabIndex={0}
      onClick={handlePlay}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePlay();
        }
      }}
    >
      <img className="media-card__art" src={photo} alt={name} />
      <div className="media-card__caption">{name}</div>
    </div>
  );
};

export default SongCard;
