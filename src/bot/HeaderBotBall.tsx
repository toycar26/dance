import { useEffect, useState } from "react";
import { EmotionBallAvatar } from "@/avatar/EmotionBallAvatar";

const PEEK_EMOTIONS = ["02", "03", "10", "13", "16", "19", "30", "33", "35", "14", "11"];

function pickEmotion(prev: string) {
  let next = prev;
  for (let i = 0; i < 6 && next === prev; i++) {
    next = PEEK_EMOTIONS[Math.floor(Math.random() * PEEK_EMOTIONS.length)];
  }
  return next;
}

export function HeaderBotBall() {
  const [emotion, setEmotion] = useState(
    () => PEEK_EMOTIONS[Math.floor(Math.random() * PEEK_EMOTIONS.length)],
  );

  useEffect(() => {
    const id = window.setInterval(() => setEmotion(pickEmotion), 3200 + Math.floor(Math.random() * 1200));
    return () => window.clearInterval(id);
  }, []);

  return (
    <button
      type="button"
      className="header-bot-ball"
      title="换个表情"
      aria-label="换个表情"
      onClick={() => setEmotion(pickEmotion)}
    >
      <EmotionBallAvatar emotion={emotion} size={64} interactive title="换个表情" />
    </button>
  );
}
