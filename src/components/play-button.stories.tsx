import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PlayAvatar, PlayButton, PlayIcon } from "./play-button";

const meta = {
  title: "Action/PlayButton",
  component: PlayButton,
  args: { label: "아침 알림", playing: false },
} satisfies Meta<typeof PlayButton>;

export default meta;
type Story = StoryObj<typeof meta>;

function useFakePlayback() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setProgress((value) => (value + 0.02) % 1), 100);
    return () => clearInterval(timer);
  }, [playing]);
  return { playing, progress, toggle: () => setPlaying(!playing) };
}

export const Icon: Story = {
  name: "PlayIcon",
  render: function Render() {
    const { playing, progress, toggle } = useFakePlayback();
    return (
      <div className="flex items-center gap-3">
        <PlayButton label="예시 문장" playing={playing} onClick={toggle}>
          <PlayIcon playing={playing} progress={progress} size={40} />
        </PlayButton>
        <span className="text-sm">세탁이 끝났어요!</span>
      </div>
    );
  },
};

export const Avatar: Story = {
  name: "PlayAvatar",
  render: function Render() {
    const { playing, progress, toggle } = useFakePlayback();
    return (
      <div className="flex gap-4">
        <PlayButton label="레몬" playing={playing} onClick={toggle}>
          <PlayAvatar src="images/lemon-avatar.webp" playing={playing} progress={progress} />
        </PlayButton>
        <PlayButton label="이미지 없는 목소리" playing={playing} onClick={toggle}>
          <PlayAvatar playing={playing} progress={progress} />
        </PlayButton>
      </div>
    );
  },
};
