import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, VolumeX, Download, ListMusic } from "lucide-react";

/**
 * React Music Player – normal CSS version (no Tailwind)
 *
 * Styles live in App.css (.mp-* classes).
 * Usage: <MusicPlayer songs={yourArray} />
 */

const fallbackSongs = [
  {
    image: "https://i.ytimg.com/vi/v71R0MesbSg/mqdefault.jpg",
    downloadLink: "https://p320.djpunjab.is/data/48/58312/308777/God%20Bless%20-%20Diljit%20Dosanjh.mp3",
    name: "God Bless",
  },
  {
    image: "https://i.ytimg.com/vi/tgbNymZ7vqY/mqdefault.jpg",
    downloadLink: "https://samplelib.com/lib/preview/mp3/sample-12s.mp3",
    name: "Sample 12s",
  },
  {
    image: "https://i.ytimg.com/vi/V-_O7nl0Ii0/mqdefault.jpg",
    downloadLink: "https://samplelib.com/lib/preview/mp3/sample-6s.mp3",
    name: "Sample 6s",
  },
];

function formatTime(sec) {
  if (!isFinite(sec)) return "0:00";
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export default function MusicPlayer({ songs }) {
  const playlist = useMemo(() => (songs?.length ? songs : fallbackSongs), [songs]);

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0); // 0=off, 1=one, 2=all

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(0.9);
  const [muted, setMuted] = useState(false);

  const audioRef = useRef(null);

  // Refs to avoid stale closures in event handlers
  const indexRef = useRef(0);
  const repeatRef = useRef(0);
  const shuffleRef = useRef(false);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    repeatRef.current = repeatMode;
    if (audioRef.current) audioRef.current.loop = repeatMode === 1;
  }, [repeatMode]);
  useEffect(() => {
    shuffleRef.current = shuffle;
  }, [shuffle]);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const handleNext = (fromEnded = false) => {
    const len = playlist.length;
    if (!len) return;
    const i = indexRef.current;
    const rep = repeatRef.current;
    const shuf = shuffleRef.current;

    // Repeat one: the audio element loops, nothing to change
    if (rep === 1) {
      if (!isPlayingRef.current) setIsPlaying(true);
      return;
    }

    // If we're at the last track, no repeat-all, no shuffle, and ended naturally -> stop
    if (fromEnded && rep === 0 && !shuf && i === len - 1) {
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.currentTime = 0;
      return;
    }

    if (shuf && len > 1) {
      let rand = Math.floor(Math.random() * len);
      if (rand === i) rand = (rand + 1) % len;
      setIndex(rand);
      return;
    }

    setIndex((prev) => (prev + 1) % len);
  };
  const handleNextRef = useRef(handleNext);
  useEffect(() => {
    handleNextRef.current = handleNext;
  });

  // Initialize audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onLoaded = () => setDuration(audio.duration || 0);
    const onEnded = () => handleNextRef.current(true);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("ended", onEnded);

    audio.volume = volume;
    audio.muted = muted;
    audio.loop = repeatRef.current === 1;

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load track when index or playlist changes (not on play/pause toggles)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = playlist[index]?.downloadLink || "";
    audio.load();
    setCurrentTime(0);
  }, [index, playlist]);

  // Keep audio playing/paused in sync
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  // Keyboard shortcuts (registered once, using refs/DOM audio for fresh values)
  useEffect(() => {
    const onKey = (e) => {
      const target = e.target;
      const tag = (target?.tagName || "").toLowerCase();
      if (target?.isContentEditable || ["input", "textarea", "select", "button", "a"].includes(tag)) return;

      const audio = audioRef.current;
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === "ArrowRight" && audio) {
        e.preventDefault();
        audio.currentTime = Math.min(audio.currentTime + 5, audio.duration || 0);
      } else if (e.key === "ArrowLeft" && audio) {
        e.preventDefault();
        audio.currentTime = Math.max(0, audio.currentTime - 5);
      } else if (e.key.toLowerCase() === "s") {
        setShuffle((s) => !s);
      } else if (e.key.toLowerCase() === "l") {
        setRepeatMode((m) => (m + 1) % 3);
      } else if (e.key.toLowerCase() === "m") {
        setMuted((m) => !m);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = playlist[index];

  const handlePrev = () => {
    setIndex((i) => (i - 1 + playlist.length) % playlist.length);
  };

  const onSeek = (e) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) audioRef.current.currentTime = val;
  };

  const cycleRepeat = () => setRepeatMode((m) => (m + 1) % 3);

  return (
    <div className="mp-root">
      {/* animated liquid background */}
      <div className="mp-liquid-bg">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>

      <div className="mp-card glass">
        {/* Header */}
        <div className="mp-header">
          <div className="mp-header-left">
            <ListMusic className="mp-icon" />
            <h1 className="mp-title">React Music Player</h1>
          </div>
          <div className="mp-count">
            {index + 1} / {playlist.length}
          </div>
        </div>

        {/* Artwork + Title */}
        <div className="mp-hero">
          <div className="mp-art-wrap">
            <img src={current?.image} alt={current?.name} className="mp-art" />
            <div className="mp-art-shine" />
          </div>
          <div className="mp-hero-right">
            <div>
              <div className="mp-track-name">{current?.name || "Untitled"}</div>
              <div className="mp-track-file">{current?.downloadLink?.split("/").pop()?.replace(/%20/g, " ")}</div>
            </div>

            {/* Progress */}
            <div>
              <div className="mp-timebar">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(duration || 0))}
                value={Math.floor(currentTime || 0)}
                onChange={onSeek}
                className="mp-range glass-track"
                aria-label="Seek"
              />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mp-controls">
          <div className="mp-transport">
            <button
              onClick={() => setShuffle((s) => !s)}
              className={`mp-btn chip ${shuffle ? "is-active" : ""}`}
              title="Shuffle (S)"
              type="button"
            >
              <Shuffle className={`mp-icon ${shuffle ? "is-accent" : ""}`} />
            </button>
            <button onClick={handlePrev} className="mp-btn chip" title="Previous" type="button">
              <SkipBack className="mp-icon-lg" />
            </button>
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="mp-btn-primary pill"
              title="Play/Pause (Space)"
              type="button"
            >
              {isPlaying ? <Pause className="mp-icon-lg" /> : <Play className="mp-icon-lg" />}
            </button>
            <button onClick={() => handleNext(false)} className="mp-btn chip" title="Next" type="button">
              <SkipForward className="mp-icon-lg" />
            </button>
            <button
              onClick={cycleRepeat}
              className={`mp-btn chip ${repeatMode ? "is-active" : ""}`}
              title={`Repeat (${["Off", "One", "All"][repeatMode]})  (L)`}
              type="button"
            >
              <Repeat className={`mp-icon ${repeatMode ? "is-info" : ""}`} />
            </button>
          </div>

          <div className="mp-right">
            <button onClick={() => setMuted((m) => !m)} className="mp-btn chip" title="Mute (M)" type="button">
              {muted || volume === 0 ? <VolumeX className="mp-icon" /> : <Volume2 className="mp-icon" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                setMuted(v === 0);
              }}
              className="mp-range mp-range-sm glass-track"
              title="Volume"
              aria-label="Volume"
            />
            <a href={current?.downloadLink} download className="mp-btn chip" title="Download" target="_blank" rel="noopener noreferrer">
              <Download className="mp-icon" />
            </a>
          </div>
        </div>

        {/* Playlist */}
        <div className="mp-list">
          {playlist.map((s, i) => (
            <button
              type="button"
              key={`${s.downloadLink}-${i}`}
              onClick={() => setIndex(i)}
              className={`mp-list-item glass ${i === index ? "is-selected" : ""}`}
            >
              <img src={s.image} alt={s.name} className="mp-list-thumb" />
              <div className="mp-list-text">
                <div className="mp-list-title">{s.name}</div>
                <div className="mp-list-sub">{s.downloadLink?.split("/").pop()?.replace(/%20/g, " ")}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
