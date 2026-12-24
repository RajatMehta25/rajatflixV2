import React, { useCallback, useEffect, useRef } from "react";
import FootballCard from "./FootballCard";
import LoadingCard from "./LoadingCard";
import { logEvent } from "firebase/analytics";
import moment from "moment";
import { getAnalyticsInstance } from "./firebase";

const FootballSection = ({
  loadingFootballCard,
  searchChannel,
  selectedCategory,
  setFootballCardData,
  setFootballCardLoading,
  onChangeChannelSearch,
  setFootballCardSources,
  footballFrameref,
  setChannel,
}) => {
  const retryRef = useRef(0);
  const activeRef = useRef(true);
  const retryTimerRef = useRef(null);

  const fetchFootballCardData = useCallback(async () => {
    setFootballCardLoading(true);
    try {
      const response = await fetch("https://damitv.st/papi/matches/all");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!activeRef.current) return;
      setFootballCardData(Array.isArray(data) ? data : []);
      onChangeChannelSearch("");
      retryRef.current = 0;
    } catch (error) {
      console.error("Error fetching football card data:", error);
      if (activeRef.current && retryRef.current < 5) {
        retryRef.current += 1;
        retryTimerRef.current = setTimeout(fetchFootballCardData, 1000 * retryRef.current);
      } else {
        retryRef.current = 0;
      }
    } finally {
      if (activeRef.current) setFootballCardLoading(false);
    }
  }, [onChangeChannelSearch, setFootballCardData, setFootballCardLoading]);

  useEffect(() => {
    activeRef.current = true;
    fetchFootballCardData();
    return () => {
      activeRef.current = false;
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [fetchFootballCardData]);

  const fetchFootballSources = async (sources, channels, streamedSources) => {
    if (!Array.isArray(sources) || sources.length === 0 || !sources[0]?.id) return;

    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const streamedSourcesArray = (Array.isArray(streamedSources) ? streamedSources : []).map((source) => ({
      id: source.id,
      name: source.name,
      embedUrl: `https://embedindia.st/embed/${source.id}`,
    }));
    const newChannels = [...(Array.isArray(channels) ? channels : []), ...streamedSourcesArray];

    if (/android/i.test(userAgent) && typeof navigator.vibrate === "function") {
      navigator.vibrate(200);
    }

    const analytics = getAnalyticsInstance();
    if (analytics) {
      logEvent(analytics, "match_select", {
        match_id: String(sources[0].id),
        timestamp: moment().format("YYYY-MM-DD HH:mm:ss"),
        category: "football",
      });
    }

    setFootballCardSources(newChannels);
    footballFrameref?.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setChannel(`https://damitv.st/embed/?id=${sources[0].id}`);
  };

  const allMatches = searchChannel();
  const matches = (Array.isArray(allMatches) ? allMatches : []).filter((ele) => ele?.category === selectedCategory);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", width: "100%" }}>
        {loadingFootballCard ? (
          <LoadingCard />
        ) : (
          matches.map((ele) => (
            <FootballCard
              poster={ele.poster}
              key={ele.id}
              homeLogo={ele?.teams?.home?.badge}
              awayLogo={ele?.teams?.away?.badge}
              homeName={ele?.teams?.home?.name}
              awayName={ele?.teams?.away?.name}
              status={ele?.status}
              time={ele.date}
              league={ele.league}
              onClick={() => fetchFootballSources(ele.sources, ele?.tvChannels, ele?.substreams)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default FootballSection;
