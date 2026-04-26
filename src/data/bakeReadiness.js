export const BAKE_ZONES = {
  TOO_EARLY:     "too_early",
  EARLY_WINDOW:  "early_window",
  PRIME_EARLY:   "prime_early",
  BAKE_NOW:      "bake_now",
  PRIME_LATE:    "prime_late",
  LATE_WINDOW:   "late_window",
  EXTENDED_LATE: "extended_late",
  OVERPROOFED:   "overproofed",
};

export const BAKE_ZONE_CONFIG = {
  too_early: {
    label:       "Still waking up",
    shortLabel:  "Too early",
    emoji:       "😴",
    color:       "#9c7050",
    bg:          "#f7f0e3",
    glow:        false,
    pulse:       false,
    explanation: "Your starter is still building strength. The yeast population isn't large enough yet.",
    breadResult: "Dough won't rise well. Likely flat and dense with little flavour.",
    advice:      "Wait until your starter has at least doubled and is visibly bubbly.",
  },
  early_window: {
    label:       "Getting there",
    shortLabel:  "Early window",
    emoji:       "🌱",
    color:       "#5a8a30",
    bg:          "#eef6e4",
    glow:        false,
    pulse:       false,
    explanation: "Starter is rising well and bubbly. Usable but not yet at full power.",
    breadResult: "Good rise, open crumb, mild and balanced flavour. Slightly less oven spring than at peak.",
    advice:      "You can bake now if needed — waiting will noticeably improve results.",
  },
  prime_early: {
    label:       "Almost ready — prime window",
    shortLabel:  "Almost perfect",
    emoji:       "⚡",
    color:       "#c17f24",
    bg:          "#fdf3e0",
    glow:        true,
    pulse:       false,
    explanation: "Starter is approaching peak with maximum upward momentum. A great time to start your dough.",
    breadResult: "Excellent rise, open airy crumb, mild to balanced sourness. Strong oven spring.",
    advice:      "Get your ingredients ready. This is one of the best moments to mix your dough.",
  },
  bake_now: {
    label:       "Bake Now!",
    shortLabel:  "Peak — bake now",
    emoji:       "🔥",
    color:       "#ffffff",
    bg:          "#c17f24",
    glow:        true,
    pulse:       true,
    explanation: "Your starter is at peak activity. Maximum yeast power, perfect gluten development in your dough.",
    breadResult: "Best possible rise, beautiful open crumb, balanced sourness. This is what you train for.",
    advice:      "Mix your dough now for the best result. Don't wait.",
  },
  prime_late: {
    label:       "Still perfect",
    shortLabel:  "Just past peak",
    emoji:       "✨",
    color:       "#b07820",
    bg:          "#fef6e6",
    glow:        true,
    pulse:       false,
    explanation: "Just past peak but still in prime condition. Slightly more acidity developing now.",
    breadResult: "Excellent rise, marginally more sour than at peak. Still produces a beautiful loaf.",
    advice:      "Bake soon — you are in the sweet spot but the window is narrowing.",
  },
  late_window: {
    label:       "Late but good",
    shortLabel:  "Late window",
    emoji:       "🕐",
    color:       "#9a6820",
    bg:          "#faecd6",
    glow:        false,
    pulse:       false,
    explanation: "Starter is past peak and declining. Still active enough to raise your dough well.",
    breadResult: "Noticeably more sour flavour. Slightly denser crumb. Handle your dough gently — gluten strands are beginning to weaken.",
    advice:      "Bake now if you want more sourness. Be gentle when shaping — structure is weaker.",
  },
  extended_late: {
    label:       "Usable — act fast",
    shortLabel:  "Extended late",
    emoji:       "⚠️",
    color:       "#8a4010",
    bg:          "#f5e0cc",
    glow:        false,
    pulse:       false,
    explanation: "Starter has declined significantly. Weaker rise power, high acidity, looser structure.",
    breadResult: "Strong sour flavour, denser crumb, potentially gummy inside. Dough will be slack and harder to shape.",
    advice:      "Only bake if you have no other option. Consider feeding your starter soon.",
  },
  overproofed: {
    label:       "Too late — feed me",
    shortLabel:  "Overproofed",
    emoji:       "😵",
    color:       "#7a2020",
    bg:          "#f5dada",
    glow:        false,
    pulse:       false,
    explanation: "Your starter has exhausted its food. Gluten structure has broken down significantly.",
    breadResult: "Very sour, flat, potentially gummy loaf. The starter no longer has enough power to raise dough.",
    advice:      "Feed your starter and wait for the next cycle before baking.",
  },
};

export function getBakeReadiness(feedTimestamp, prediction) {
  if (!prediction || !feedTimestamp) {
    return {
      zone:   BAKE_ZONES.TOO_EARLY,
      config: BAKE_ZONE_CONFIG.too_early,
      relToPeak: -999,
      isInWindow: false,
      isIdeal:    false,
      times: null,
    };
  }

  const now        = Date.now();
  const feedTime   = new Date(feedTimestamp).getTime();
  const elapsedMin = (now - feedTime) / 60000;
  const { peakMinutes } = prediction;
  const relToPeak  = elapsedMin - peakMinutes;

  let zone;
  if      (relToPeak < -120) zone = BAKE_ZONES.TOO_EARLY;
  else if (relToPeak < -60)  zone = BAKE_ZONES.EARLY_WINDOW;
  else if (relToPeak < -15)  zone = BAKE_ZONES.PRIME_EARLY;
  else if (relToPeak <=  15) zone = BAKE_ZONES.BAKE_NOW;
  else if (relToPeak <=  60) zone = BAKE_ZONES.PRIME_LATE;
  else if (relToPeak <= 120) zone = BAKE_ZONES.LATE_WINDOW;
  else if (relToPeak <= 240) zone = BAKE_ZONES.EXTENDED_LATE;
  else                        zone = BAKE_ZONES.OVERPROOFED;

  const t = (offset) => new Date(feedTime + (peakMinutes + offset) * 60000);

  return {
    zone,
    config:     BAKE_ZONE_CONFIG[zone],
    relToPeak,
    isInWindow: relToPeak >= -120 && relToPeak <= 240,
    isIdeal:    relToPeak >= -60  && relToPeak <= 60,
    times: {
      rise:         new Date(feedTime + prediction.riseMinutes  * 60000),
      peak:         t(0),
      windowOpen:   t(-120),
      windowClose:  t(240),
      idealOpen:    t(-60),
      idealClose:   t(60),
      feedAgain:    new Date(feedTime + prediction.feedMinutes  * 60000),
    },
    elapsedMin,
    peakMinutes,
  };
}

export function formatAbsoluteTime(date) {
  if (!date) return "—";
  return date.toLocaleTimeString(undefined, {
    hour:   "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatRelativeTime(totalMinutes) {
  if (totalMinutes == null || isNaN(totalMinutes)) return "—";
  const abs  = Math.abs(Math.round(totalMinutes));
  const past = totalMinutes < 0;
  if (abs < 60) {
    const label = abs === 1 ? "1 minute" : `${abs} minutes`;
    return past ? `${label} ago` : `in ${label}`;
  }
  const h   = Math.floor(abs / 60);
  const m   = abs % 60;
  const hLabel = h === 1 ? "1 hour" : `${h} hours`;
  const str = m === 0 ? hLabel : `${hLabel} ${m} minutes`;
  return past ? `${str} ago` : `in ${str}`;
}
