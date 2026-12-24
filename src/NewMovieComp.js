import React, { useEffect, useState } from "react";

const NewMovieComp = () => {
  const [movieName, setMovieName] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [movieId, setMovieId] = useState("tt1375666");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setError("");
        const query = encodeURIComponent(movieName.trim());
        const response = await fetch(`https://moviesapi.to/api/discover/movie?query=${query}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { data } = await response.json();
        setMovies(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error searching movies:", err);
          setMovies([]);
          setError("Unable to search movies right now.");
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [movieName]);

  return (
    <div className="page-shell">
      <div className="eyebrow">Cinema</div>
      <h1 className="page-heading">Movies</h1>
      <div className="section-frame">
        <iframe
          className="iframe"
          src={`https://moviesapi.club/movie/${encodeURIComponent(movieId)}`}
          title="Primary movie player"
          allow="fullscreen"
        />
      </div>
      <div className="section-frame">
        <iframe
          className="iframe"
          src={`https://player.vidplus.to/embed/movie/${encodeURIComponent(movieId)}?server=14`}
          title="Alternate movie player"
          allow="fullscreen"
        />
      </div>

      <div className="search-bar">
        <input
          type="text"
          className="search"
          placeholder="Search movie name"
          value={movieName}
          onChange={(e) => setMovieName(e.target.value)}
        />
      </div>
      {error ? <p role="alert" className="subtle-note">{error}</p> : null}
      <div className="movie-grid">
        {movies.map((movie, index) => (
          <div
            key={movie.tmdbid || `${movie.orig_title}-${index}`}
            className="movie-tile"
            role="button"
            tabIndex={0}
            onClick={() => setMovieId(movie.tmdbid || movie.imdb_id)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setMovieId(movie.tmdbid || movie.imdb_id)}
          >
            <h2>{movie.orig_title}</h2>
            <p>{[movie.quality, movie.year].filter(Boolean).join(" · ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewMovieComp;
