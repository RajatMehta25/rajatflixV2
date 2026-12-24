import React, { useState, useEffect } from "react";

const fetchImages = async (movieId) => {
  if (!movieId) return null;
  const response = await fetch(`https://api.imdbapi.dev/titles/${encodeURIComponent(movieId)}/images`);
  if (!response.ok) return null;
  const data = await response.json();
  return data.images?.[0]?.url || null;
};

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedMovieId, setSelectedMovieId] = useState("tt1375666");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchMovies = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `https://moviesapi.to/api/discover/movie?direction=desc&page=${page}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const rows = Array.isArray(payload?.data) ? payload.data : [];
        const withImages = await Promise.all(
          rows.map(async (movie) => ({
            ...movie,
            imageUrl: await fetchImages(movie.imdb_id).catch(() => null),
          })),
        );
        if (active) setMovies((prev) => (page === 1 ? withImages : [...prev, ...withImages]));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error fetching movies:", err);
          if (active) setError("Unable to load movies right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMovies();
    return () => {
      active = false;
      controller.abort();
    };
  }, [page]);

  return (
    <div className="page-shell">
      <div className="eyebrow">Discover</div>
      <h1 className="page-heading">Movies</h1>
      <div className="section-frame">
        <iframe
          className="iframe"
          src={`https://moviesapi.club/movie/${encodeURIComponent(selectedMovieId)}`}
          title="Selected movie"
        />
      </div>
      {error ? <p role="alert" className="subtle-note">{error}</p> : null}
      <div className="movie-grid">
        {movies.map((movie) => {
          const id = movie.tmdbid || movie.imdb_id;
          return (
            <div
              key={id}
              className={`movie-tile ${selectedMovieId === id ? "is-active" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedMovieId(id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedMovieId(id)}
            >
              {movie.imageUrl ? <img src={movie.imageUrl} alt={movie.orig_title} loading="lazy" /> : null}
              <h2>{movie.orig_title}</h2>
              <p>{[movie.quality, movie.year].filter(Boolean).join(" · ")}</p>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <button type="button" className="customButton" onClick={() => setPage((prev) => prev + 1)} disabled={loading}>
          {loading ? "Loading…" : "Load More"}
        </button>
      </div>
    </div>
  );
};

export default Movies;
