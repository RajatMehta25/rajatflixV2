import moment from "moment";

import React, { memo } from "react";

import "./FootballCard.css";

const FALLBACK_LOGO = "https://github.com/RajatMehta25/rajatflixV2/blob/main/public/rajatflix.png?raw=true";

const FootballCard = ({ homeLogo, awayLogo, homeName, awayName, status, time, score, league, onClick, poster }) => {
  const posterLinkResolver = (posterUrl) => {
    if (posterUrl && posterUrl.startsWith("http")) {
      return posterUrl;
    }
    return `https://damitv.st${posterUrl || ""}`;
  };

  const teamLogoResolver = (logo) => (logo && logo.startsWith("http") ? logo : FALLBACK_LOGO);

  return (
    <div
      className="football-card"
      style={{
        backgroundImage: `url(${posterLinkResolver(poster)})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="league">{league}</div>
      <div className="teams">
        <div className="team">
          <span className="team-name">{homeName}</span>
          <img className="team-logo" src={teamLogoResolver(homeLogo)} alt={`${homeName} logo`} />
        </div>
        <span>VS</span>
        <div className="team">
          <span className="team-name">{awayName}</span>
          <img className="team-logo" src={teamLogoResolver(awayLogo)} alt={`${awayName} logo`} />
        </div>
      </div>

      {status === 1 ? (
        <>
          <span className="status-live">Live</span>
          {score ? <div>{score}</div> : null}
        </>
      ) : (
        <span>{time ? moment(time).format("MMMM Do YYYY, h:mm a") : "TBD"}</span>
      )}
    </div>
  );
};

export default memo(FootballCard);
