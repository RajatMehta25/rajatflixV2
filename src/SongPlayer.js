import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cast, Download, Music2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const SongPlayer = ({ audioRef, songs, playingLink, nowPlaying, onSelectSong, onCast }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [hasError, setHasError] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const seekingRef = useRef(false);
  const seekValueRef = useRef(0);

  const playlist = useMemo(() => (Array.isArray(songs) ? songs : []), [songs]);
  const currentIndex = useMemo(
    () => playlist.findIndex((song) => song.downloadLink === playingLink),
    [playlist, playingLink],
  );
  const currentSong = currentIndex >= 0 ? playlist[currentIndex] : null;
  const title = nowPlaying || currentSong?.name || "Select a song to play";
  const artwork = currentSong?.image;

  // Reset transport state whenever the track changes
  useEffect(() => {
    seekingRef.current = false;
    setIsSeeking(false);
    setSeekValue(0);
    seekValueRef.current = 0;
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
  }, [playingLink]);

  // Keep elapsed time tightly in sync with the audio element (timeupdate is ~4 Hz)
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frame = 0;
    let lastShown = -1;
    const tick = () => {
      const audio = audioRef.current;
      if (audio && !seekingRef.current) {
        const time = audio.currentTime || 0;
        const rounded = Math.round(time * 10) / 10;
        if (rounded !== lastShown) {
          lastShown = rounded;
          setCurrentTime(time);
          setSeekValue(time);
          seekValueRef.current = time;
        }
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isPlaying, audioRef]);

  const changeTrack = useCallback(
    (delta) => {
      if (!playlist.length) return;
      const base = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex = (base + delta + playlist.length) % playlist.length;
      const next = playlist[nextIndex];
      onSelectSong(next.downloadLink, next.name);
    },
    [playlist, currentIndex, onSelectSong],
  );

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !playingLink) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const commitSeek = useCallback(
    (seconds) => {
      const audio = audioRef.current;
      const max = Number.isFinite(audio?.duration) ? audio.duration : 0;
      const next = Math.max(0, Math.min(seconds, max || seconds));
      if (audio) audio.currentTime = next;
      setCurrentTime(next);
      setSeekValue(next);
      seekValueRef.current = next;
    },
    [audioRef],
  );

  const startSeeking = () => {
    seekingRef.current = true;
    setIsSeeking(true);
  };

  const endSeeking = () => {
    if (!seekingRef.current) return;
    seekingRef.current = false;
    setIsSeeking(false);
    commitSeek(seekValueRef.current);
  };

  const handleSeekChange = (event) => {
    const next = Number(event.target.value);
    setSeekValue(next);
    seekValueRef.current = next;
    // Pointer drags commit on release; keyboard/single-click changes commit immediately.
    if (!seekingRef.current) commitSeek(next);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      if (audio.volume === 0) audio.volume = 0.8;
    } else {
      audio.muted = true;
    }
  };

  const handleVolume = (event) => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextVolume = Number(event.target.value);
    audio.volume = nextVolume;
    audio.muted = nextVolume === 0;
  };

  const handleDownload = () => {
    if (!playingLink) return;
    const safeName = (title || "rajatflix-song")
      .replace(/[^a-zA-Z0-9 _.-]/g, "")
      .trim()
      .replace(/\s+/g, " ");
    const anchor = document.createElement("a");
    anchor.href = playingLink;
    anchor.download = `${safeName || "rajatflix-song"}.mp3`;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const shownTime = isSeeking ? seekValue : Math.min(currentTime, duration || Infinity);
  const progress = duration > 0 ? Math.min(100, Math.max(0, (shownTime / duration) * 100)) : 0;
  const volumePercent = (muted ? 0 : volume) * 100;

  return (
    <div className="song-player">
      <div className="song-player__art-wrap">
        {artwork ? (
          <img className="song-player__art" src={artwork} alt={title} loading="lazy" />
        ) : (
          <div className="song-player__art song-player__art--empty">
            <Music2 size={32} />
          </div>
        )}
        <span className="song-player__art-shine" aria-hidden="true" />
      </div>

      <div className="song-player__body">
        <div className="song-player__meta">
          <div className="eyebrow">Now Playing</div>
          <div className="song-player__title" title={title}>
            {title}
          </div>
          <div className="song-player__sub">
            {currentIndex >= 0 ? `Track ${currentIndex + 1} of ${playlist.length}` : "Rajat Mehta"}
          </div>
        </div>

        <div className="song-player__progress">
          <span className="song-player__time">{formatTime(shownTime)}</span>
          <input
            type="range"
            className="song-player__range"
            min="0"
            max={duration || 0}
            step="any"
            value={Math.min(shownTime, duration || 0)}
            style={{ "--seek-progress": `${progress}%` }}
            onPointerDown={startSeeking}
            onPointerUp={endSeeking}
            onPointerCancel={endSeeking}
            onMouseUp={endSeeking}
            onTouchEnd={endSeeking}
            onBlur={endSeeking}
            onChange={handleSeekChange}
            disabled={!duration}
            aria-label="Seek song"
          />
          <span className="song-player__time">{formatTime(duration)}</span>
        </div>

        {hasError ? (
          <div className="song-player__error" role="alert">
            Unable to load this track. Try another song or download it directly.
          </div>
        ) : null}

        <div className="song-player__controls">
          <div className="song-player__transport">
            <button
              type="button"
              className="song-player__icon-btn"
              onClick={() => changeTrack(-1)}
              disabled={!playlist.length}
              aria-label="Previous song"
              title="Previous song"
            >
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button
              type="button"
              className="song-player__play-btn"
              onClick={togglePlay}
              disabled={!playingLink}
              aria-label={isPlaying ? "Pause" : "Play"}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            <button
              type="button"
              className="song-player__icon-btn"
              onClick={() => changeTrack(1)}
              disabled={!playlist.length}
              aria-label="Next song"
              title="Next song"
            >
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>

          <div className="song-player__volume">
            <button
              type="button"
              className="song-player__icon-btn song-player__icon-btn--sm"
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute" : "Mute"}
            >
              {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              className="song-player__volume-range"
              min="0"
              max="1"
              step="0.01"
              value={muted ? 0 : volume}
              style={{ "--seek-progress": `${volumePercent}%` }}
              onChange={handleVolume}
              aria-label="Volume"
            />
          </div>
        </div>

        <div className="song-player__actions">
          <button type="button" className="downloadButton song-player__action" onClick={onCast} disabled={!playingLink}>
            <Cast size={18} />
            <span>Play on TV</span>
          </button>
          <button type="button" className="downloadButton song-player__action" onClick={handleDownload} disabled={!playingLink}>
            <Download size={18} />
            <span>Download</span>
          </button>
        </div>
      </div>

      <audio
        ref={audioRef}
        loop
        preload="metadata"
        src={playingLink}
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          setIsPlaying(false);
          if (!seekingRef.current) setCurrentTime(audioRef.current?.currentTime || 0);
        }}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(event) => {
          if (seekingRef.current) return;
          setCurrentTime(event.currentTarget.currentTime);
        }}
        onLoadedMetadata={(event) => {
          const d = event.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onDurationChange={(event) => {
          const d = event.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onSeeked={(event) => {
          if (seekingRef.current) return;
          setCurrentTime(event.currentTarget.currentTime);
        }}
        onVolumeChange={(event) => {
          setVolume(event.currentTarget.volume);
          setMuted(event.currentTarget.muted);
        }}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />
    </div>
  );
};

export default SongPlayer;
