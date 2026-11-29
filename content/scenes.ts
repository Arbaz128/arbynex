// Short generated scenes (Google Flow, Veo 3.1 Lite), trimmed and compressed
// into public/media/scenes with their audio. No faces, no real clients.

export type Scene = { src: string; poster: string; alt: string };

export const sceneControls = {
  soundOn: "Turn sound on",
  soundOff: "Turn sound off",
  play: "Play video",
  pause: "Pause video",
};

const scene = (name: string, alt: string): Scene => ({
  src: `/media/scenes/${name}.mp4`,
  poster: `/media/scenes/${name}.webp`,
  alt,
});

/** Scenes shown on agent pages, keyed by agent slug. */
export const agentScenes: Record<string, Scene> = {
  "sales-lead-agent": scene(
    "sales-night-booking",
    "A phone on a nightstand at night lights up with a new message, then a notification: Job booked, Tue 9:00 AM.",
  ),
  "voice-agent": scene(
    "voice-incoming-call",
    "A phone on a workshop bench, surrounded by tools, shows an incoming call.",
  ),
  "customer-support-agent": scene(
    "support-inbox",
    "A laptop on a desk at dusk shows a support inbox where messages are marked resolved one by one.",
  ),
};

/** Home page scene for the home services niche. */
export const homeServicesScene = scene(
  "home-services-van",
  "A work van parked in a driveway in the morning. The phone on its dashboard shows a calendar filling with new appointments.",
);
