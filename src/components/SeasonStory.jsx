import { useState, useEffect } from "react";
import { fetchStory, getStorySync } from "../lib/dataCache";

function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

export default function SeasonStory({ slug, season, primaryColor = "#888" }) {
  const [story, setStory] = useState(() => {
    const cached = getStorySync(slug, season);
    return cached !== undefined ? cached : null;
  });
  const [loaded, setLoaded] = useState(() => getStorySync(slug, season) !== undefined);

  useEffect(() => {
    const cached = getStorySync(slug, season);
    if (cached !== undefined) {
      setStory(cached);
      setLoaded(true);
      return;
    }
    setLoaded(false);
    setStory(null);
    fetchStory(slug, season).then((s) => {
      setStory(s);
      setLoaded(true);
    });
  }, [slug, season]);

  if (!loaded || !story) {
    return (
      <div
        className={`bg-(--bg-card) border border-(--bd) rounded-xl px-6 py-5 h-full flex flex-col ${!loaded ? "animate-pulse" : "opacity-40"}`}>
        <div className="flex items-baseline gap-2.5 mb-4">
          <Sk className="w-44 h-4" />
          <Sk className="w-12 h-3" />
        </div>
        <Sk className="w-full h-3 mb-2" />
        <Sk className="w-full h-3 mb-2" />
        <Sk className="w-3/4 h-3 mb-4" />
        <Sk className="w-full h-3 mb-2" />
        <Sk className="w-full h-3 mb-2" />
        <Sk className="w-2/3 h-3 mb-auto" />
        <div className="flex items-center gap-2 mt-6">
          <Sk className="w-7 h-7 rounded-full shrink-0" />
          <div className="flex flex-col gap-1">
            <Sk className="w-20 h-2.5" />
            <Sk className="w-28 h-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-(--bg-card) border border-(--bd) rounded-xl px-6 py-5 h-full flex flex-col">
      <div className="flex items-baseline gap-2.5">
        <h2 className="text-base font-bold text-(--tx-primary) leading-tight">
          {story.name}
        </h2>
        <span className="text-xs text-(--tx-dim) tabular-nums shrink-0">
          {season}
        </span>
      </div>

      {story.tldr && (
        <p className="text-sm text-(--tx-5) leading-relaxed mt-2.5">
          {story.tldr}
        </p>
      )}

      <p className="text-sm text-(--tx-body) leading-relaxed mt-2 flex-1">
        {story.description}
      </p>

      {story.tags?.length > 0 && (
        <div className="flex gap-2 mt-4 flex-wrap">
          {story.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-semibold rounded-full px-2.5 py-0.5"
              style={{
                color: primaryColor,
                border: `1px solid ${primaryColor}40`,
              }}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 mt-4">
        <img
          src="https://api.dicebear.com/10.x/thumbs/svg?seed=8qb59us7"
          alt="AI"
          className="w-7 h-7 rounded-full shrink-0"
        />
        <div className="flex flex-col">
          <p className="text-xs text-(--tx-meta)">Written by AI</p>
          {story.last_updated && (
            <p className="text-[11px] text-(--tx-meta)">
              Updated{" "}
              {new Date(story.last_updated).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
