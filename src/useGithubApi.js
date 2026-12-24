import { useEffect } from "react";

const useGithubApi = (url, setData, setFirstLink, setFirstName) => {
  useEffect(() => {
    if (!url || typeof setData !== "function") return undefined;
    const controller = new AbortController();
    let active = true;

    const fetchData = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        const rows = Array.isArray(json?.data) ? json.data : [];
        if (!active) return;
        setData(rows);
        if (typeof setFirstLink === "function") setFirstLink(rows[0]?.downloadLink ?? "");
        if (typeof setFirstName === "function") setFirstName(rows[0]?.name ?? "");
      } catch (error) {
        if (error.name !== "AbortError") console.error("Error fetching data from GitHub API:", error);
      }
    };

    fetchData();
    return () => {
      active = false;
      controller.abort();
    };
  }, [url, setData, setFirstLink, setFirstName]);
};

export default useGithubApi;
