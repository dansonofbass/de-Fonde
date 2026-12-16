"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** One shared native asset. Explicit play is available when autoplay is blocked. */
export function PartnerVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const visible = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const video = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // A user may explicitly opt into playback with reduced motion enabled.
    let optedIn = false;
    video.muted = true;
    const sync = () => {
      if (
        !visible.current ||
        document.hidden ||
        userPaused.current ||
        (reduced.matches && !optedIn)
      )
        video.pause();
      else {
        if (!video.getAttribute("src")) {
          video.src = "/videos/fxpro.mp4";
          video.load();
        }
        void video.play().catch(() => {
          /* Poster and explicit play remain available. */
        });
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current =
          entry.isIntersecting && entry.intersectionRatio >= 0.2;
        sync();
      },
      { threshold: [0, 0.2] },
    );
    const motionChanged = () => {
      optedIn = false;
      sync();
    };
    const explicitPlay = () => {
      optedIn = true;
      sync();
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("partner-play", explicitPlay);
    observer.observe(video);
    reduced.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", sync);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("partner-play", explicitPlay);
      video.pause();
    };
  }, []);
  return (
    <figure className="partner-video">
      <div className="partner-video-frame">
        <video
          ref={ref}
          width={1920}
          height={1080}
          autoPlay
          muted
          loop
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload noremoteplayback"
          preload="none"
          poster="/videos/fxpro-poster.jpg"
          aria-label="FxPro promotional video, muted"
          onError={() => setUnavailable(true)}
        >
          Your browser does not support video playback.
        </video>
        {!unavailable && (
          <button
            type="button"
            className="video-toggle"
            aria-label={playing ? "Pause FxPro video" : "Play FxPro video"}
            onClick={() => {
              const video = ref.current!;
              if (playing) {
                userPaused.current = true;
                video.pause();
              } else {
                userPaused.current = false;
                video.dispatchEvent(new Event("partner-play"));
              }
            }}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
        )}
      </div>
      <figcaption>
        {unavailable
          ? "Video unavailable. Please try again later."
          : "FxPro promotional video · Trading involves risk. Capital is at risk."}
      </figcaption>
    </figure>
  );
}
