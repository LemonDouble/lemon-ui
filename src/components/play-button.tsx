"use client";

import type { ComponentProps, ReactNode } from "react";
import { AudioLines, Pause, Play } from "lucide-react";

type Playback = { playing: boolean; progress: number };

// 재생하는 동안 둘레에 진행 정도를 그린다. progress는 0~1
function PlaybackRing({ playing, progress, size, children }: Playback & { size: number; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: playing ? `conic-gradient(var(--color-primary) ${progress * 100}%, var(--color-border) 0)` : undefined,
      }}
      className="relative block shrink-0 rounded-full p-1"
    >
      {children}
    </span>
  );
}

export function PlayIcon({ playing, progress, size = 48 }: Playback & { size?: number }) {
  const Icon = playing ? Pause : Play;
  return (
    <PlaybackRing playing={playing} progress={progress} size={size}>
      <span
        className={`flex size-full items-center justify-center rounded-full text-primary ${playing ? "bg-surface" : "bg-primary-dim"}`}
      >
        {/* 삼각형은 무게중심이 왼쪽에 있어서 1px 옮겨야 가운데로 보인다 */}
        <Icon size={size * 0.36} fill="currentColor" strokeWidth={1} className={playing ? "" : "translate-x-px"} />
      </span>
    </PlaybackRing>
  );
}

// 목소리, 음악처럼 얼굴이나 표지가 있는 소리. 그림이 없으면 소리 모양 아이콘을 보여 준다
export function PlayAvatar({ src, playing, progress, size = 72 }: Playback & { src?: string | null; size?: number }) {
  const Icon = playing ? Pause : Play;
  return (
    <PlaybackRing playing={playing} progress={progress} size={size}>
      {/* 아이콘 배경이 반투명이라, 불투명한 바탕이 없으면 진행 표시가 비친다 */}
      <span className="block size-full overflow-hidden rounded-full bg-surface">
        {src ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center bg-primary-dim text-primary">
            <AudioLines className="size-1/2" />
          </span>
        )}
      </span>
      <span className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full border-2 border-surface bg-primary text-bg">
        <Icon size={10} fill="currentColor" strokeWidth={1} />
      </span>
    </PlaybackRing>
  );
}

// 안에 PlayIcon이나 PlayAvatar를 넣는다. 화면에 글자가 없으므로 label로 무엇을 듣는지 알린다
export function PlayButton({
  label,
  playing,
  className = "",
  ...rest
}: Omit<ComponentProps<"button">, "aria-label"> & { label: string; playing: boolean }) {
  return (
    <button
      type="button"
      aria-label={`${label} ${playing ? "멈추기" : "듣기"}`}
      className={`shrink-0 cursor-pointer rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...rest}
    />
  );
}
