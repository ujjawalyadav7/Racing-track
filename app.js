// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const video = document.querySelector(".video-element");
const scenes = document.querySelectorAll(".scene");

// Check for reduced motion preference
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const START_TIME = 2.2;

if (prefersReducedMotion) {
  // If reduced motion is preferred, let the video loop starting from START_TIME
  video.currentTime = START_TIME;
  video.play().catch(err => console.log("Video auto-play blocked or failed:", err));
  video.addEventListener("timeupdate", () => {
    if (video.currentTime < START_TIME) {
      video.currentTime = START_TIME;
    }
  });
} else {
  // Initialize video scrubbing and overlay text animations
  initImmersiveScroll();
}

function initImmersiveScroll() {


  // Setup main scroll trigger once video metadata is loaded
  function setupScrollTimeline() {
    const duration = video.duration || 10;

    // Ensure video is paused so we can scrub it
    video.pause();
    video.currentTime = START_TIME;

    const scrollPlayhead = { time: START_TIME };

    // 1. Smoothly scrub a dummy object's time using GSAP ScrollTrigger
    gsap.to(scrollPlayhead, {
      time: duration,
      ease: "none",
      scrollTrigger: {
        trigger: ".scroll-budget",
        scroller: ".app-wrapper",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2, // Adds a smooth spring easing to the time changes
        onUpdate: (self) => {
          // Only trigger seek if the browser has finished the previous seek
          // to prevent decoder queue congestion and lag
          if (!video.seeking) {
            video.currentTime = scrollPlayhead.time;
          }
        }
      }
    });

    // 2. Coordinated timeline for scene overlay transitions
    const sceneTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".scroll-budget",
        scroller: ".app-wrapper",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    // Scene 1: Starts fully visible, fades out
    sceneTl.to("#scene-1", { opacity: 0, y: -40, ease: "power1.inOut" }, 0.0)
           .to("#scene-1", { pointerEvents: "none" }, 0.1);

    // Scene 2: Fades in, holds, then fades out
    sceneTl.fromTo("#scene-2", 
      { opacity: 0, y: 40, pointerEvents: "none" },
      { opacity: 1, y: 0, pointerEvents: "auto", ease: "power1.inOut" }, 
      0.25
    )
    .to("#scene-2", { opacity: 0, y: -40, ease: "power1.inOut" }, 0.55)
    .to("#scene-2", { pointerEvents: "none" }, 0.65);

    // Scene 3: Fades in, stays active
    sceneTl.fromTo("#scene-3", 
      { opacity: 0, y: 40, pointerEvents: "none" },
      { opacity: 1, y: 0, pointerEvents: "auto", ease: "power1.inOut" }, 
      0.8
    );
  }

  // Handle metadata loading
  if (video.readyState >= 1) {
    setupScrollTimeline();
  } else {
    video.addEventListener("loadedmetadata", setupScrollTimeline);
  }

  // Backup: Keep updating video duration on resize or load to keep triggers precise
  window.addEventListener("resize", () => {
    ScrollTrigger.refresh();
  });
}
