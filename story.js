const byId=id=>document.getElementById(id);
const clinicVideo = byId("clinic-video");
const story = byId("video-story");
const storyScreen = story.querySelector(".screen");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let scrollFrame = 0;
let pendingTime = 0;

function seekToScroll() {
  if (!story.classList.contains("scrubbing") || clinicVideo.seeking) return;
  if (Math.abs(clinicVideo.currentTime - pendingTime) >= 1 / 48) {
    clinicVideo.currentTime = pendingTime;
  }
}

function syncStory() {
  scrollFrame = 0;
  if (!story.classList.contains("scrubbing")) return;

  const travel = Math.max(1, story.offsetHeight - storyScreen.offsetHeight);
  const progress = Math.min(1, Math.max(0, window.scrollY / travel));
  story.classList.toggle("story-started", progress > 0.02);
  const start = Math.min(2.15, clinicVideo.duration / 5);
  const end = Math.max(start, clinicVideo.duration - 1 / 24);
  const h=storyScreen.clientHeight, w=storyScreen.clientWidth;
  const fitted=Math.min(h,w*9/16);
  const reveal=Math.max(0,1-progress*3);
  const mobile=w<=600;
  const zoom=Math.max((mobile?1.92:2.48)*h/fitted,w*1.58/(fitted*16/9));
  story.style.setProperty("--zoom",1+(zoom-1)*reveal);
  story.style.setProperty("--dx",mobile?"0px":Math.min(w*.125,Math.max(0,(zoom*fitted*1.05-w)/2))*reveal+"px");
  story.style.setProperty("--dy",(mobile?-.13:.005)*h*reveal+"px");
  story.style.setProperty("--fade",Math.max(0,1-progress*7));
  document.querySelector("progress").value=progress;
  document.querySelector(".filmbar span").textContent="0"+Math.min(3,1+Math.floor(progress*3))+"　—　03";
  pendingTime = start + progress * (end - start);
  seekToScroll();
}

function queueStorySync() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(syncStory);
}

function setStoryMode() {
  const scrubbing = !motionPreference.matches && Number.isFinite(clinicVideo.duration) && !clinicVideo.error
    && !clinicVideo.querySelector("source").dataset.failed;
  const modeChanged = story.classList.contains("scrubbing") !== scrubbing;
  story.classList.toggle("scrubbing", scrubbing);
  if (modeChanged && location.hash && byId(location.hash.slice(1))) {
    byId(window.location.hash.slice(1)).scrollIntoView({ behavior: "instant" });
  }
  clinicVideo.controls = !scrubbing;
  if (scrubbing) {
    clinicVideo.pause();
    queueStorySync();
  }
}

clinicVideo.addEventListener("loadedmetadata", setStoryMode);
clinicVideo.addEventListener("error", setStoryMode);
clinicVideo.querySelector("source").addEventListener("error", (event) => {
  event.currentTarget.dataset.failed = "true";
  setStoryMode();
});
clinicVideo.addEventListener("seeked", seekToScroll);
motionPreference.addEventListener("change", setStoryMode);
window.addEventListener("scroll", queueStorySync, { passive: true });
window.addEventListener("resize", queueStorySync);
window.addEventListener("pageshow", queueStorySync);
setStoryMode();
