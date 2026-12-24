import { useState, useEffect, useRef, useCallback, Suspense, lazy, useMemo } from "react";
import { format } from "date-fns";
import { logEvent } from "firebase/analytics";
import { getAnalyticsInstance } from "./firebase";
import { toast } from "react-toastify";
import { Tabs } from "antd";
import { jsonData } from "./LiveTvChannels";
import SongCard from "./SongCard";
import SongPlayer from "./SongPlayer";
import useHandleDivWheel from "./useHandleDivWheel";
import useGithubApi from "./useGithubApi";
import UserCount from "./UserCount";
import Overlay from "./Overlay";
import "./FootballCard.css";

const FootballSection = lazy(() => import("./FootballSection"));

const FALLBACK_LOGO = "https://github.com/RajatMehta25/rajatflixV2/blob/main/public/rajatflix.png?raw=true";

const SOURCE_CONFIG = [
  {
    key: "Source_1",
    label: "Source 1",
    tv: (id, season, episode) => `https://vidcore.net/tv/${id}/${season}/${episode}?hideServer=true`,
    movie: (id) => `https://vidcore.net/movie/${id}?hideServer=true`,
  },
  {
    key: "Source_2",
    label: "Source 2",
    tv: (id, season, episode) => `https://web.nxsha.app/embed/tv/${id}/${season}/${episode}`,
    movie: (id) => `https://web.nxsha.app/embed/movie/${id}`,
  },
  {
    key: "Source_3",
    label: "Source 3",
    tv: (id, season, episode) => `https://www.vidking.net/embed/tv/${id}/${season}/${episode}`,
    movie: (id) => `https://www.vidking.net/embed/movie/${id}`,
  },
  {
    key: "Source_4",
    label: "Source 4",
    tv: (id, season, episode) => `https://player.vidplus.to/embed/tv/${id}/${season}/${episode}`,
    movie: (id) => `https://player.vidplus.to/embed/movie/${id}`,
  },
  {
    key: "Source_5",
    label: "Source 5",
    tv: (id, season, episode) => `https://streambox-scrapper.vercel.app/stream/series/${id}/${season}/${episode}`,
    movie: (id) => `https://streambox-scrapper.vercel.app/stream/movie/${id}`,
  },
];

const TVSeriesData = [
  {
    id: 215072,
    name: "A Shop for killers",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/7yUY1HUyQuybbvkAAhLzQ7x1l9g.jpg",
    seriesData: [
      { season: 1, episodes: 8 },
      { season: 2, episodes: 8 },
    ],
  },
  {
    id: 158282,
    name: "Lock UPP",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/hRMpjPcg3P4wsdCl61KNXum1Itf.jpg",
    seriesData: [
      { season: 1, episodes: 71 },
      { season: 2, episodes: 10 },
    ],
  },
  {
    id: 326367,
    name: "Alliance",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/t9Og3WjlXcptadBFhLFJL3cSMDy.jpg",
    seriesData: [{ season: 1, episodes: 8 }],
  },
  {
    id: 240983,
    name: "Sapne vs Everyone",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/ajBMZ9JNpfrecj4xpZz49tCONBm.jpg",
    seriesData: [
      { season: 1, episodes: 5 },
      { season: 2, episodes: 5 },
    ],
  },
  {
    id: 247769,
    name: "Kapil Sharma",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMl3eP7UPS03MX_lRpn0XqWIVR0hizM1nEFg&s",
    seriesData: [
      { season: 1, episodes: 13 },
      { season: 2, episodes: 13 },
      { season: 3, episodes: 14 },
      { season: 4, episodes: 13 },
    ],
  },
  {
    id: 94997,
    name: "House of the Dragon",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/7V0Ebks0GgpKvQ7QbLAIdX5dos4.jpg",
    seriesData: [
      { season: 1, episodes: 10 },
      { season: 2, episodes: 8 },
      { season: 3, episodes: 1 },
    ],
  },
  {
    id: 220102,
    name: "Spider Noir",
    img: "https://m.media-amazon.com/images/S/pv-target-images/68a476ef999551fb0e7053dcf4e8da0dd4d528557a2ef6b8b1dfc955eb258bd3.png",
    seriesData: [{ season: 1, episodes: 8 }],
  },
  {
    id: 273240,
    name: "Off Campus",
    img: "https://m.media-amazon.com/images/S/pv-target-images/f19c7e550a4c984dd0fed38014bc6baefc59c09e4c342b6d390851a4ea70da85.png",
    seriesData: [{ season: 1, episodes: 8 }],
  },
  {
    id: 60574,
    name: "The Peaky Blinders",
    img: "https://m.media-amazon.com/images/S/pv-target-images/f7ffc4ffa21f3ae373bacf9502771bf724f2503b177e415d8aacc56d6ca05970.jpg",
    seriesData: [
      { season: 1, episodes: 6 },
      { season: 2, episodes: 6 },
      { season: 3, episodes: 6 },
      { season: 4, episodes: 6 },
      { season: 5, episodes: 6 },
      { season: 6, episodes: 6 },
    ],
  },
  {
    id: 90966,
    name: "Gullak",
    img: "https://image.tmdb.org/t/p/original/47fUYgqURqbp0aT65CJdmOKHyJj.jpg",
    seriesData: [
      { season: 1, episodes: 5 },
      { season: 2, episodes: 5 },
      { season: 3, episodes: 5 },
      { season: 4, episodes: 5 },
      { season: 5, episodes: 7 },
    ],
  },
  {
    id: 96421,
    name: "Hostel Daze ",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/5GZQ9BWhCifOe82PngY1xgqVEuG.jpg",
    seriesData: [
      { season: 1, episodes: 5 },
      { season: 2, episodes: 4 },
      { season: 3, episodes: 6 },
      { season: 4, episodes: 6 },
    ],
  },
];

const MoviesData = [
  { id: 1145110, name: "KING", img: "https://www.themoviedb.org/t/p/w1280/mCeqj456ZX9ylpdgOfUAdffF8xM.jpg" },
  { id: 1003596, name: "Avengers:Doomsday", img: "https://www.themoviedb.org/t/p/w1280/jzPwsojjFStf5lR5Nm07w2hH56G.jpg" },
  { id: 1170608, name: "Dune Part 3", img: "https://www.themoviedb.org/t/p/w1280/d43fvHQsIMa4kpyhKXw0haEJIvI.jpg" },
  {
    id: 969681,
    name: "Spiderman Brand New Day",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/iPOn6DinuVyLY17YM9mKuPofV08.jpg",
  },
  { id: 82596, name: "Emily in Paris", img: "https://www.themoviedb.org/t/p/w1280/c0bkO416OU7YGdOFktk45H8REgL.jpg" },
  {
    id: 1081003,
    name: "SuperGirl",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/1QCWdqzTfh2x9UylVpspIU6QTuM.jpg",
  },
  { id: 1368337, name: "Odyssey", img: "https://media.themoviedb.org/t/p/w600_and_h900_face/5rhTDKUhPYvpdQIijFIs5VoWsON.jpg" },
  {
    id: 1315772,
    name: "Minions Monsters",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/nz7i42yhLIJ4ve9JKgM6NthoLHO.jpg",
  },
  { id: 1475803, name: "Governor", img: "https://media.themoviedb.org/t/p/w600_and_h900_face/cdWjYREo8RXkPxnZLvuG08QJrP.jpg" },
  {
    id: 1351908,
    name: "BAharat Bahgya Vidhata",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/tf5lLrrikOswHKHpzW0UiHycJEx.jpg",
  },
  {
    id: 1308553,
    name: "Hai Jawani Toh IShq hona h",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/vmlJz6qVzYgei2V74GvnmcuQfW.jpg",
  },
  { id: 931285, name: "Mortal Kombat", img: "https://image.tmdb.org/t/p/original/mUExj4VneG3S0Ysufxnj9JPZEHQ.jpg" },
  { id: 936075, name: "Michael", img: "https://image.tmdb.org/t/p/original/5HgVwIzug5iCoprtj4ZSvcHjjI1.jpg" },
  { id: 687163, name: "Project Hail Mary", img: "https://image.tmdb.org/t/p/original/kutdTXxqWJ7KYmnll8nSrtWWsCR.jpg" },
  {
    id: 1439930,
    name: "The Punisher",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/qQclTgLMDvGBuUBFGHRipxkEwWR.jpg",
  },
  {
    id: 1628448,
    name: "Maa Behen",
    img: "https://media.themoviedb.org/t/p/w116_and_h174_face/dpQIeEunpgj0C4rngb6OFb4zSd1.jpg",
  },
  {
    id: 1239134,
    name: "Bhoot Bangla",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/79RBp8afL4u4z3nVGR78z6eIvBB.jpg",
  },
  {
    id: 1320660,
    name: "Pati Patni Aur Woh Do",
    img: "https://media.themoviedb.org/t/p/w600_and_h900_face/x0RUPvba4JlCCkyyEZGlQFIFVuF.jpg",
  },
  { id: 1628367, name: "Kartavya", img: "https://media.themoviedb.org/t/p/w600_and_h900_face/2I689w0K02r5oXawo08W8yNYIzx.jpg" },
];

// const channelNumberArray = [885, 886, 887];
const channelNumberArray = ["tsn1", "tsn2", "tsn3", "tsn4", "tsn5"];
// const channelNumberArrayESPN = [44, 45];
const channelNumberArrayESPN = ["espn-usa", "espn2-usa", "espn-deportes"];
const channelNumberArrayFoxSports = ["fox-sports-1-usa"];
const channelNumberArrayHBO = [
  { channelNumber: 690, name: "HBO Comedy" },
  { channelNumber: 691, name: "HBO Family" },
  { channelNumber: 692, name: "HBO Latino" },
  { channelNumber: 693, name: "HBO Signature" },
  { channelNumber: 321, name: "HBO 1" },
  { channelNumber: 694, name: "HBO Zone" },
  { channelNumber: 689, name: "HBO 2" },
];
const channelNumberArrayWWE = [{ channelNumber: 376, name: "WWE" }];
const channelNumberArrayBBC = [
  { channelNumber: 305, name: "BBC AMerica" },
  { channelNumber: 306, name: "BBC" },
  { channelNumber: 307, name: "BBC Sport" },
  { channelNumber: 308, name: "BBC News" },
  { channelNumber: 309, name: "BBC World" },
  { channelNumber: 310, name: "BBC One" },
];

const liveTVChannelUrl = (channelNumber) => `https://ondemand.st/embed/channel/?id=${channelNumber}`;

const SourcePanel = ({
  config,
  searchTVSeriesSource,
  onSearchTVSeriesSourceChange,
  searchMovieSource,
  onSearchMovieSourceChange,
  seriesList,
  moviesList,
  onSelectSeries,
  onSelectMovie,
}) => (
  <div className="source-panel">
    <h2>Series {config.label}</h2>
    <div className="search-bar">
      <input
        onChange={(e) => onSearchTVSeriesSourceChange(e.target.value)}
        value={searchTVSeriesSource}
        placeholder="Search TV Series"
        className="search"
      />
    </div>
    <div className="netflixRow">
      <div className="rowPoster">
        {seriesList.map((ele) => (
          <button type="button" key={ele.id} className="downloadButtonSeries" onClick={() => onSelectSeries(config, ele)}>
            <img src={ele.img} alt={ele.name} />
            <div className="posterTitle">{ele.name}</div>
          </button>
        ))}
      </div>
    </div>

    <h2>Movies {config.label}</h2>
    <div className="search-bar">
      <input
        onChange={(e) => onSearchMovieSourceChange(e.target.value)}
        value={searchMovieSource}
        placeholder="Search Movie"
        className="search"
      />
    </div>
    <div className="netflixRow">
      <div className="rowPoster">
        {moviesList.map((ele) => (
          <button type="button" key={ele.id} className="downloadButtonSeries" onClick={() => onSelectMovie(config, ele)}>
            <img src={ele.img} alt={ele.name} />
            <div className="posterTitle">{ele.name}</div>
          </button>
        ))}
      </div>
    </div>
  </div>
);

const MoviesBox = () => {
  const containerRef = useRef();
  const playref = useRef();
  const iframeRef = useRef(null);
  const FootballNewref = useRef();
  const FootballCardref = useRef();
  const Songref = useRef();
  const audioRef = useRef();
  const footballFrameref = useRef();
  const NewContentRef = useRef();

  const [searchFrame, onChangeSearchFrame] = useState("");
  const [channelSearch, onChangeChannelSearch] = useState("");
  const [searchSong, onChangeSearchSong] = useState("");
  const [searchMovieSource, onSearchMovieSourceChange] = useState("");
  const [searchTVSeriesSource, onSearchTVSeriesSourceChange] = useState("");

  const [SongData, setSongData] = useState([]);
  const [movieFrame, setMovieFrame] = useState([]);
  const [playingLink, setSongPlayLink] = useState("");
  const [playLink, setplayLink] = useState("");
  const [nowPlaying, setNowPlaying] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [NewContentSrc, setNewContentSrc] = useState("");
  const [channel, setChannel] = useState("");
  const [FootballCardData, setFootballCardData] = useState([]);
  const [FootballCardSources, setFootballCardSources] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("football");
  const [loadingFootballCard, setFootballCardLoading] = useState(false);
  const [footballSource2, setFootballSource2] = useState("");
  const [seriesObject, setSeriesObject] = useState({});
  const [key, setKey] = useState("Source_1");

  useHandleDivWheel(containerRef);

  useGithubApi(
    "https://raw.githubusercontent.com/RajatMehta25/TV/main/Songs.json",
    setSongData,
    setSongPlayLink,
    setNowPlaying,
  );
  useGithubApi("https://raw.githubusercontent.com/RajatMehta25/TV/main/MovieFrame.json", setMovieFrame);

  const logContentEvent = useCallback((eventName, contentName, category) => {
    const analytics = getAnalyticsInstance();
    if (!analytics) return;
    logEvent(analytics, eventName, {
      content_name: contentName,
      category,
      timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
    });
  }, []);

  const selectSong = useCallback(
    (link, name) => {
      if (!link) return;
      setSongPlayLink(link);
      setNowPlaying(name || "");
      logContentEvent("song_play", name || "", "song");
    },
    [logContentEvent],
  );

  // Only attempt ad removal on same-origin iframes; cross-origin content is inaccessible.
  const handleIframeLoad = useCallback(() => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      const adElements = doc.querySelectorAll("iframe,img,a,script");
      adElements?.forEach((ele) => {
        const src = ele.src || ele.href || "";
        if (/(^|[/.])(ads?|xads?|soliads)([/.]|$)|c\.adsco\.re/i.test(src)) {
          ele.remove();
        }
      });
    } catch (err) {
      console.warn("Unable to inspect iframe content:", err);
    }
  }, []);

  // when movieFrame loads, set initial playLink and activeIndex using the sliced frames
  useEffect(() => {
    const frames = movieFrame?.slice(1) || [];
    if (frames.length > 0) {
      setplayLink(frames[0].playLink);
      setActiveIndex(0);
    }
  }, [movieFrame]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.play().catch(() => {
      // Autoplay is blocked until the user interacts; the play button handles that.
    });
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return undefined;

    const ms = navigator.mediaSession;
    const currentSong = SongData.find((ele) => ele.downloadLink === playingLink);
    ms.metadata = new MediaMetadata({
      title: nowPlaying,
      artist: "Rajat Mehta",
      artwork: [{ src: currentSong?.image || FALLBACK_LOGO }],
    });

    const changeTrack = (delta) => {
      if (!SongData.length) return;
      const currentIndex = SongData.findIndex((ele) => ele.downloadLink === playingLink);
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + delta + SongData.length) % SongData.length;
      selectSong(SongData[nextIndex].downloadLink, SongData[nextIndex].name);
    };

    ms.setActionHandler("play", async () => {
      try {
        await audio.play();
        ms.playbackState = "playing";
      } catch (err) {
        console.warn("MediaSession play failed:", err);
      }
    });
    ms.setActionHandler("pause", () => {
      audio.pause();
      ms.playbackState = "paused";
    });
    ms.setActionHandler("previoustrack", () => changeTrack(-1));
    ms.setActionHandler("nexttrack", () => changeTrack(1));
    ms.setActionHandler("seekto", (details) => {
      if (details.fastSeek && "fastSeek" in audio) {
        audio.fastSeek(details.seekTime);
        return;
      }
      audio.currentTime = details.seekTime;
    });

    return () => {
      ["play", "pause", "previoustrack", "nexttrack", "seekto"].forEach((action) => ms.setActionHandler(action, null));
    };
  }, [playingLink, nowPlaying, SongData, selectSong]);

  const searchMovieFrame = useCallback(() => {
    if (!searchFrame?.trim()) return movieFrame?.slice(1) || [];
    const term = searchFrame.toLowerCase().trim();
    return (movieFrame || []).filter((ele) => ele.name?.toLowerCase().includes(term));
  }, [movieFrame, searchFrame]);

  const searchChannel = useCallback(() => {
    const matches = Array.isArray(FootballCardData) ? FootballCardData : [];
    if (!channelSearch?.trim()) return matches;
    const term = channelSearch.toLowerCase().trim();
    return matches.filter((ele) => {
      const homeName = ele?.teams?.home?.name?.toLowerCase() || "";
      const awayName = ele?.teams?.away?.name?.toLowerCase() || "";
      return (homeName.includes(term) || awayName.includes(term)) && ele?.category === selectedCategory;
    });
  }, [FootballCardData, channelSearch, selectedCategory]);

  const searchSongs = useCallback(() => {
    const term = searchSong.toLowerCase().trim();
    return (SongData || []).filter((ele) => ele.name?.toLowerCase().includes(term));
  }, [SongData, searchSong]);

  // Google Cast integration (script is loaded on demand; public/index.html no longer duplicates it)
  useEffect(() => {
    window["__onGCastApiAvailable"] = (isAvailable) => {
      if (!isAvailable || !window.chrome?.cast || !window.cast?.framework) return;
      try {
        const castContext = window.cast.framework.CastContext.getInstance();
        castContext.setOptions({
          receiverApplicationId: window.chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
          autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
        });
        const castSession = castContext.getCurrentSession();
        const mediaManager = castSession?.getMediaSession?.();
        mediaManager?.addEventListener(window.cast.framework.events.EventType.MEDIA_STATUS, (event) => {
          const mediaStatus = event.mediaStatus;
          const audio = audioRef.current;
          if (!audio) return;
          if (mediaStatus.playerState === "PLAYING") {
            audio.play().catch(() => {});
          } else if (mediaStatus.playerState === "PAUSED") {
            audio.pause();
          } else if (mediaStatus.playerState === "IDLE" && mediaStatus.idleReason === "CANCELLED") {
            audio.currentTime = mediaStatus.currentTime || 0;
          }
        });
      } catch (error) {
        console.warn("Cast initialization failed:", error);
      }
    };

    if (!window.cast?.framework) {
      if (!document.querySelector('script[src*="cast_sender.js"]')) {
        const script = document.createElement("script");
        script.src = "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
        script.async = true;
        document.body.appendChild(script);
      }
    } else {
      window["__onGCastApiAvailable"](true);
    }

    return () => {
      delete window["__onGCastApiAvailable"];
    };
  }, []);

  const showCastDialog = () => {
    if (!window.cast?.framework || !window.chrome?.cast) {
      console.error("Cast framework or chrome.cast is not available.");
      return;
    }
    const castContext = window.cast.framework.CastContext.getInstance();
    castContext.requestSession().then(
      () => castMedia(),
      (error) => console.error("Error starting Cast session:", error),
    );
  };

  const castMedia = useCallback(() => {
    const castSession = window.cast?.framework?.CastContext?.getInstance()?.getCurrentSession();
    if (!castSession || !window.chrome?.cast?.media) return;

    const mediaInfo = new window.chrome.cast.media.MediaInfo(playingLink, "audio/mp3");
    mediaInfo.repeatMode = window.chrome.cast.media.RepeatMode.REPEAT_SINGLE;
    mediaInfo.metadata = new window.chrome.cast.media.MusicTrackMediaMetadata();
    const currentSong = SongData.find((ele) => ele.downloadLink === playingLink);
    mediaInfo.metadata.title = currentSong?.name || "Song Title";
    mediaInfo.metadata.artist = "RAJAT MEHTA";
    if (currentSong?.image) mediaInfo.metadata.images = [new window.chrome.cast.Image(currentSong.image)];

    const request = new window.chrome.cast.media.LoadRequest(mediaInfo);
    castSession.loadMedia(request).then(
      () => {
        if (audioRef.current?.src === playingLink) {
          audioRef.current.pause();
          audioRef.current.volume = 0;
        }
      },
      (error) => console.error("Error loading media:", error),
    );
  }, [playingLink, SongData]);

  useEffect(() => {
    if (playLink && iframeRef.current) {
      iframeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [playLink]);

  useEffect(() => {
    if (FootballCardSources.length > 0 && FootballNewref.current) {
      setChannel(FootballCardSources[0]?.embedUrl);
      FootballNewref.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [FootballCardSources]);

  // Keep activeIndex in sync with playLink (handles manual clicks from user)
  useEffect(() => {
    const frames = searchMovieFrame();
    const idx = frames.findIndex((f) => f.playLink === playLink);
    if (idx >= 0) setActiveIndex(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playLink]);

  // Update playLink when activeIndex changes
  useEffect(() => {
    const frames = searchMovieFrame();
    const current = frames[activeIndex % frames.length];
    if (current?.playLink) setplayLink(current.playLink);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const categories = useMemo(() => {
    const rows = Array.isArray(FootballCardData) ? FootballCardData : [];
    return [...new Set(rows.map((item) => item?.category).filter(Boolean))];
  }, [FootballCardData]);

  const fetchLiveTvSource2 = async (ele) => {
    try {
      const res = await fetch(`https://in4.vlive.in/drm.php?id=${encodeURIComponent(ele)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data?.url && typeof data.clearkey === "string" && data.clearkey.includes(":")) {
        const [keyid, key] = data.clearkey.split(":");
        const iframeSrc = `https://vlive.pages.dev/pl.html?manifest=${encodeURIComponent(data.url)}&keyid=${encodeURIComponent(keyid)}&key=${encodeURIComponent(key)}`;
        window.open(iframeSrc, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.warn("Live TV source unavailable:", err);
      toast.error("Not Available For Now");
    }
  };

  const filteredTVSeries = useMemo(() => {
    const term = searchTVSeriesSource.toLowerCase().trim();
    return term ? TVSeriesData.filter((ele) => ele.name.toLowerCase().includes(term)) : TVSeriesData;
  }, [searchTVSeriesSource]);

  const filteredMovies = useMemo(() => {
    const term = searchMovieSource.toLowerCase().trim();
    return term ? MoviesData.filter((ele) => ele.name.toLowerCase().includes(term)) : MoviesData;
  }, [searchMovieSource]);

  const handleSelectSeries = useCallback(
    (config, ele) => {
      setNewContentSrc(config.tv(ele.id, ele.seriesData[0]?.season ?? 1, 1));
      setSeriesObject(ele);
      NewContentRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      logContentEvent("content_select", ele.name, "movie/tv");
    },
    [logContentEvent],
  );

  const handleSelectMovie = useCallback(
    (config, ele) => {
      setNewContentSrc(config.movie(ele.id));
      setSeriesObject({});
      NewContentRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      logContentEvent("content_select", ele.name, "movie/tv");
    },
    [logContentEvent],
  );

  const sourceItems = useMemo(
    () =>
      SOURCE_CONFIG.map((config) => ({
        key: config.key,
        label: config.label,
        children: (
          <SourcePanel
            config={config}
            searchTVSeriesSource={searchTVSeriesSource}
            onSearchTVSeriesSourceChange={onSearchTVSeriesSourceChange}
            searchMovieSource={searchMovieSource}
            onSearchMovieSourceChange={onSearchMovieSourceChange}
            seriesList={filteredTVSeries}
            moviesList={filteredMovies}
            onSelectSeries={handleSelectSeries}
            onSelectMovie={handleSelectMovie}
          />
        ),
      })),
    [searchTVSeriesSource, searchMovieSource, filteredTVSeries, filteredMovies, handleSelectSeries, handleSelectMovie],
  );

  return (
    <div className="MovieContainer" ref={containerRef}>
      <UserCount />
      <div className="social-bar">
        <p>Request your favorite Movies, TV Series &amp; Songs on</p>
        <a
          className="social-link"
          href="https://t.me/+1wEy8JHlLuIyNDll"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Telegram"
        >
          <svg
            width="50px"
            height="50px"
            viewBox="0 0 256 256"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid"
          >
            <g>
              <path
                d="M128,0 C57.307,0 0,57.307 0,128 L0,128 C0,198.693 57.307,256 128,256 L128,256 C198.693,256 256,198.693 256,128 L256,128 C256,57.307 198.693,0 128,0 L128,0 Z"
                fill="#40B3E0"
              ></path>
              <path
                d="M190.2826,73.6308 L167.4206,188.8978 C167.4206,188.8978 164.2236,196.8918 155.4306,193.0548 L102.6726,152.6068 L83.4886,143.3348 L51.1946,132.4628 C51.1946,132.4628 46.2386,130.7048 45.7586,126.8678 C45.2796,123.0308 51.3546,120.9528 51.3546,120.9528 L179.7306,70.5928 C179.7306,70.5928 190.2826,65.9568 190.2826,73.6308"
                fill="#FFFFFF"
              ></path>
              <path
                d="M98.6178,187.6035 C98.6178,187.6035 97.0778,187.4595 95.1588,181.3835 C93.2408,175.3085 83.4888,143.3345 83.4888,143.3345 L161.0258,94.0945 C161.0258,94.0945 165.5028,91.3765 165.3428,94.0945 C165.3428,94.0945 166.1418,94.5735 163.7438,96.8115 C161.3458,99.0505 102.8328,151.6475 102.8328,151.6475"
                fill="#D2E5F1"
              ></path>
              <path
                d="M122.9015,168.1154 L102.0335,187.1414 C102.0335,187.1414 100.4025,188.3794 98.6175,187.6034 L102.6135,152.2624"
                fill="#B5CFE4"
              ></path>
            </g>
          </svg>
        </a>
        <a
          className="social-link"
          href="https://whatsapp.com/channel/0029VaoNQcz3WHTPgUWQ5V39"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
        >
          <svg
            width="50px"
            height="50px"
            viewBox="-1.5 0 259 259"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid"
          >
            <g>
              <path
                d="M67.6631045,221.823373 L71.8484512,223.916047 C89.2873956,234.379413 108.819013,239.262318 128.350631,239.262318 C189.735716,239.262318 239.959876,189.038158 239.959876,127.653073 C239.959876,98.3556467 228.101393,69.7557778 207.17466,48.8290445 C186.247927,27.9023111 158.345616,16.0438289 128.350631,16.0438289 C66.9655467,16.0438289 16.7413867,66.2679889 17.4389445,128.350631 C17.4389445,149.277365 23.7169645,169.50654 34.1803311,186.945485 L36.9705622,191.130831 L25.8096378,232.28674 L67.6631045,221.823373 Z"
                fill="#00E676"
              ></path>
              <path
                d="M219.033142,37.66812 C195.316178,13.2535978 162.530962,0 129.048189,0 C57.8972956,0 0.697557778,57.8972956 1.39511556,128.350631 C1.39511556,150.67248 7.67313556,172.296771 18.1365022,191.828389 L0,258.096378 L67.6631045,240.657433 C86.4971645,251.1208 107.423898,256.003705 128.350631,256.003705 L128.350631,256.003705 C198.803967,256.003705 256.003705,198.106409 256.003705,127.653073 C256.003705,93.4727423 242.750107,61.3850845 219.033142,37.66812 Z M129.048189,234.379413 L129.048189,234.379413 C110.214129,234.379413 91.380069,229.496509 75.3362401,219.7307 L71.1508934,217.638027 L30.6925422,228.101393 L41.1559089,188.3406 L38.3656778,184.155253 C7.67313556,134.628651 22.3218489,69.05822 72.5460089,38.3656778 C122.770169,7.67313556 187.643042,22.3218489 218.335585,72.5460089 C249.028127,122.770169 234.379413,187.643042 184.155253,218.335585 C168.111425,228.798951 148.579807,234.379413 129.048189,234.379413 Z M190.433273,156.9505 L182.760138,153.462711 C182.760138,153.462711 171.599213,148.579807 164.623636,145.092018 C163.926078,145.092018 163.22852,144.39446 162.530962,144.39446 C160.438289,144.39446 159.043173,145.092018 157.648058,145.789576 L157.648058,145.789576 C157.648058,145.789576 156.9505,146.487133 147.184691,157.648058 C146.487133,159.043173 145.092018,159.740731 143.696902,159.740731 L142.999345,159.740731 C142.301787,159.740731 140.906671,159.043173 140.209113,158.345616 L136.721325,156.9505 L136.721325,156.9505 C129.048189,153.462711 122.072611,149.277365 116.492149,143.696902 C115.097033,142.301787 113.00436,140.906671 111.609245,139.511556 C106.72634,134.628651 101.843436,129.048189 98.3556467,122.770169 L97.658089,121.375053 C96.9605312,120.677496 96.9605312,119.979938 96.2629734,118.584822 C96.2629734,117.189707 96.2629734,115.794591 96.9605312,115.097033 C96.9605312,115.097033 99.7507623,111.609245 101.843436,109.516571 C103.238551,108.121456 103.936109,106.028782 105.331225,104.633667 C106.72634,102.540993 107.423898,99.7507623 106.72634,97.658089 C106.028782,94.1703001 97.658089,75.3362401 95.5654156,71.1508934 C94.1703001,69.05822 92.7751845,68.3606623 90.6825112,67.6631045 L88.5898378,67.6631045 C87.1947223,67.6631045 85.1020489,67.6631045 83.0093756,67.6631045 C81.6142601,67.6631045 80.2191445,68.3606623 78.8240289,68.3606623 L78.1264712,69.05822 C76.7313556,69.7557778 75.3362401,71.1508934 73.9411245,71.8484512 C72.5460089,73.2435667 71.8484512,74.6386823 70.4533356,76.0337978 C65.5704312,82.3118178 62.7802,89.9849534 62.7802,97.658089 L62.7802,97.658089 C62.7802,103.238551 64.1753156,108.819013 66.2679889,113.701918 L66.9655467,115.794591 C73.2435667,129.048189 81.6142601,140.906671 92.7751845,151.370038 L95.5654156,154.160269 C97.658089,156.252942 99.7507623,157.648058 101.145878,159.740731 C115.794591,172.296771 132.535978,181.365022 151.370038,186.247927 C153.462711,186.945485 156.252942,186.945485 158.345616,187.643042 L158.345616,187.643042 C160.438289,187.643042 163.22852,187.643042 165.321193,187.643042 C168.808982,187.643042 172.994329,186.247927 175.78456,184.852811 C177.877233,183.457696 179.272349,183.457696 180.667465,182.06258 L182.06258,180.667465 C183.457696,179.272349 184.852811,178.574791 186.247927,177.179676 C187.643042,175.78456 189.038158,174.389445 189.735716,172.994329 C191.130831,170.204098 191.828389,166.716309 192.525947,163.22852 C192.525947,161.833405 192.525947,159.740731 192.525947,158.345616 C192.525947,158.345616 191.828389,157.648058 190.433273,156.9505 Z"
                fill="#FFFFFF"
              ></path>
            </g>
          </svg>
        </a>
      </div>

      <div className="glass-section">
        <div className="eyebrow">Soundtrack</div>
        <div className="netflix-heading">Songs</div>
        <div className="subtle-note glow-text" style={{ fontSize: "1.25rem" }}>
          Control music from your lockscreen
        </div>
        <div className="search-bar">
          <input
            onChange={(e) => onChangeSearchSong(e.target.value)}
            value={searchSong}
            placeholder="Search Song Name"
            className="search"
          />
        </div>
        <div className="media-row" ref={Songref}>
          {searchSongs().map((ele, i) => (
            <SongCard
              photo={ele.image}
              link={ele.downloadLink}
              name={ele.name}
              isActive={ele.downloadLink === playingLink}
              onSelectSong={selectSong}
              key={`${ele.name}-${i}`}
            />
          ))}
        </div>
        <SongPlayer
          audioRef={audioRef}
          songs={SongData}
          playingLink={playingLink}
          nowPlaying={nowPlaying}
          onSelectSong={selectSong}
          onCast={showCastDialog}
        />
      </div>

      <div className="glass-section">
        <div className="eyebrow">Cinema</div>
        <div className="netflix-heading">Live Stream Movies / TV Series</div>
        <div className="subtle-note">Use an ad blocker / close ads to watch</div>
        {/* <div className="section-frame">
          <iframe
            className="iframe"
            ref={iframeRef}
            src={playLink}
            title="Live stream movie or TV series"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            onLoad={handleIframeLoad}
            id="myIframe"
          />
        </div> */}
        {/* <div className="search-bar">
          <input
            onChange={(e) => onChangeSearchFrame(e.target.value)}
            value={searchFrame}
            placeholder="Search Movie/Tv Series"
            className="search"
          />
        </div> */}
        {/* <div className="media-row" ref={playref}>
          {searchMovieFrame().map((ele, i) => (
            <div
              key={`${ele.playLink}-${i}`}
              className={`poster-card ${playLink === ele.playLink ? "is-active" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => {
                setActiveIndex(i);
                logContentEvent("content_select", ele.name, "movie/tv");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveIndex(i);
                  logContentEvent("content_select", ele.name, "movie/tv");
                }
              }}
            >
              <img src={ele.image} alt={ele.name} loading="lazy" className="poster-card__img" />
              <div className="poster-card__caption">{ele.name}</div>
            </div>
          ))}
        </div> */}

        <div className="section-frame">
          <Overlay channel={NewContentSrc} />
          {Object.keys(seriesObject).length > 0 && (
            <div className="episode-strip">
              {Array.isArray(seriesObject.seriesData) &&
                seriesObject.seriesData.map((seasonData) => (
                  <div className="season-col" key={seasonData.season}>
                    <h3>Season {seasonData.season}</h3>
                    {Array.from({ length: seasonData.episodes || 0 }, (_, i) => i + 1).map((episodeNumber) => (
                      <button
                        type="button"
                        key={`${seasonData.season}-${episodeNumber}`}
                        className="downloadButton"
                        onClick={() => {
                          const config = SOURCE_CONFIG.find((item) => item.key === key) || SOURCE_CONFIG[0];
                          setNewContentSrc(config.tv(seriesObject.id, seasonData.season, episodeNumber));
                          NewContentRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                          logContentEvent("episode_select", seriesObject.name, "movie/tv");
                        }}
                      >
                        {`Episode ${episodeNumber}`}
                      </button>
                    ))}
                  </div>
                ))}
            </div>
          )}
          <iframe className="iframe" src={NewContentSrc} title="Selected series or movie" allowFullScreen ref={NewContentRef} />
        </div>

        <Tabs className="source-tabs" activeKey={key} items={sourceItems} onChange={setKey} centered size="large" />
      </div>

      <div className="glass-section">
        <div className="eyebrow">Arena</div>
        <div className="netflix-heading">Live Stream ALL SPORTS</div>
        <div className="subtle-note">Select a channel or match to load the stream below</div>
        <div className="chip-row" ref={FootballNewref}>
          {FootballCardSources.length > 0 &&
            FootballCardSources.map((ele, i) => (
              <button
                type="button"
                style={{ textTransform: "uppercase" }}
                key={`${ele.id}-${i}`}
                className="downloadButton"
                onClick={() => {
                  setChannel(ele.embedUrl || liveTVChannelUrl(ele.id));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {ele.name}
              </button>
            ))}
        </div>
        <div className="section-frame">
          <Overlay channel={channel} />
          <iframe
            className="iframe"
            src={channel}
            title="Live sports stream"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            ref={footballFrameref}
          />
        </div>

        <div className="channel-group">
          <div className="group-label">Click To Watch Live (close ads)</div>
          <div className="group-label">Live TSN TV</div>
          <div className="button-cluster">
            {channelNumberArray.map((ele, i) => (
              <button
                type="button"
                key={ele}
                className="downloadButton"
                onClick={() => {
                  setChannel(liveTVChannelUrl(ele));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {`TSN ${i + 1}`}
              </button>
            ))}
          </div>
          <div className="group-label">Live ESPN TV</div>
          <div className="button-cluster">
            {channelNumberArrayESPN.map((ele, i) => (
              <button
                type="button"
                key={ele}
                className="downloadButton"
                onClick={() => {
                  console.log("url", liveTVChannelUrl(ele));

                  setChannel(liveTVChannelUrl(ele));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {`ESPN ${i + 1}`}
              </button>
            ))}
          </div>
          <div className="group-label">Live Fox Sports TV</div>
          <div className="button-cluster">
            {channelNumberArrayFoxSports.map((ele, i) => (
              <button
                type="button"
                key={ele}
                className="downloadButton"
                onClick={() => {
                  console.log("url", liveTVChannelUrl(ele));

                  setChannel(liveTVChannelUrl(ele));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {`FoxSports ${i + 1}`}
              </button>
            ))}
          </div>
          {/* <div className="group-label">Live HBO TV</div> */}
          {/* <div className="button-cluster">
            {channelNumberArrayHBO.map((ele) => (
              <button
                type="button"
                key={ele.name}
                className="downloadButton"
                onClick={() => {
                  setChannel(liveTVChannelUrl(ele.channelNumber));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {ele.name}
              </button>
            ))}
          </div> */}
          {/* <div className="group-label">Live WWE TV</div>
          <div className="button-cluster">
            {channelNumberArrayWWE.map((ele) => (
              <button
                type="button"
                key={ele.name}
                className="downloadButton"
                onClick={() => {
                  setChannel(liveTVChannelUrl(ele.channelNumber));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {ele.name}
              </button>
            ))}
          </div> */}
          {/* <div className="group-label">Live BBC TV</div>
          <div className="button-cluster">
            {channelNumberArrayBBC.map((ele, i) => (
              <button
                type="button"
                key={ele.channelNumber}
                className="downloadButton"
                onClick={() => {
                  setChannel(liveTVChannelUrl(ele.channelNumber));
                  footballFrameref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                {`BBC ${i + 1}`}
              </button>
            ))}
          </div> */}
        </div>

        <div className="search-bar">
          <input
            onChange={(e) => onChangeChannelSearch(e.target.value)}
            value={channelSearch}
            placeholder="Search Team Name"
            className="search"
          />
        </div>
        <div className="subtle-note">For fast internet / Wi-Fi</div>
        <div className="category-row" ref={FootballCardref}>
          {categories.map((ele) => (
            <button
              type="button"
              key={ele}
              className={`customButton ${selectedCategory === ele ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(ele)}
            >
              <span>{ele}</span>
            </button>
          ))}
        </div>
        <Suspense fallback={<div className="loading-fallback">Loading matches…</div>}>
          <FootballSection
            loadingFootballCard={loadingFootballCard}
            searchChannel={searchChannel}
            selectedCategory={selectedCategory}
            setFootballCardData={setFootballCardData}
            setFootballCardLoading={setFootballCardLoading}
            onChangeChannelSearch={onChangeChannelSearch}
            setFootballCardSources={setFootballCardSources}
            footballFrameref={footballFrameref}
            setChannel={setChannel}
          />
        </Suspense>
      </div>

      <div className="glass-section">
        <div className="eyebrow">Backup Streams</div>
        <div className="netflix-heading">Football Source 2</div>
        <div className="button-cluster">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((ele, i) => (
            <button
              type="button"
              key={ele}
              className="downloadButton"
              onClick={() => setFootballSource2(`https://s29.yalla-sport.top/ch/ch${i}.php`)}
            >
              {`Link ${i + 1}`}
            </button>
          ))}
        </div>
        <div className="section-frame">
          <Overlay channel={footballSource2} />
          <iframe
            className="iframe"
            src={footballSource2}
            title="Football source 2"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>

      <div className="glass-section">
        <div className="eyebrow">IPTV</div>
        <div className="netflix-heading">Live TV Source 2</div>
        <div className="netflixRow">
          <div className="rowPoster">
            {Object.entries(jsonData)
              .map(([id, value]) => ({ id, ...value }))
              .map((ele, i) => (
                <button
                  type="button"
                  key={`${ele.id}-${i}`}
                  className="downloadButtonSeries"
                  onClick={() => fetchLiveTvSource2(ele.id)}
                >
                  <img src={ele.logo} alt={ele.name || ele.logo} />
                  <div className="posterTitle">{ele.name}</div>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoviesBox;
