"use client";

import { useEffect, useState } from "react";
import { Crop, ImagePlus, Minus, Plus, X } from "lucide-react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "./button.js";
import { Modal } from "./dialog.js";
import { FieldError, HelpText } from "./form.js";

const MAX_ZOOM = 4;
const ZOOM_STEP = 0.2;

// area는 원본에서 잘라 낼 영역(%)
type CropTarget = { original: HTMLImageElement; area?: Area };

async function loadImage(file: File) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
  } catch (error) {
    URL.revokeObjectURL(image.src);
    throw error;
  }
  return image;
}

// 세로로 긴 그림은 얼굴이 위쪽에 있을 때가 많아, 가운데가 아니라 위에서부터 자른다
function initialArea({ naturalWidth, naturalHeight }: HTMLImageElement): Area | undefined {
  if (naturalHeight <= naturalWidth) return undefined;
  return { x: 0, y: 0, width: 100, height: (naturalWidth / naturalHeight) * 100 };
}

function cropToBlob(original: HTMLImageElement, pixels: Area, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas
    .getContext("2d")!
    .drawImage(original, pixels.x, pixels.y, pixels.width, pixels.height, 0, 0, size, size);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("이미지를 만들지 못했습니다."))), "image/webp", 0.88);
  });
}

function usePreviewUrl(value: Blob | string | null) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!(value instanceof Blob)) {
      setPreviewUrl(value);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);
  return previewUrl;
}

// 이미지를 골라 정사각형으로 자른다. value에는 이미 저장된 이미지의 주소나 onChange로 받은 Blob을 넣는다.
// Blob은 WebP지만, WebP로 내보내지 못하는 브라우저에서는 PNG이므로 형식은 받는 서버에서 맞춘다
export function AvatarPicker({
  id,
  value,
  onChange,
  size = 512,
  description,
}: {
  id: string;
  value: Blob | string | null;
  onChange: (value: Blob | null) => void;
  size?: number;
  description?: string;
}) {
  const previewUrl = usePreviewUrl(value);
  const [failed, setFailed] = useState(false);
  const [applied, setApplied] = useState<CropTarget | null>(null);
  const [cropping, setCropping] = useState<CropTarget | null>(null);

  async function choose(file: File) {
    try {
      const original = await loadImage(file);
      setCropping({ original, area: initialArea(original) });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  async function apply(original: HTMLImageElement, area: Area, pixels: Area) {
    const blob = await cropToBlob(original, pixels, size);
    setApplied({ original, area });
    setCropping(null);
    onChange(blob);
  }

  return (
    <div className="flex items-center gap-3">
      <label className="flex size-18 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-border-hover bg-(--field-bg) text-fg-muted transition-colors focus-within:border-focus-ring hover:border-primary hover:text-primary">
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (picked) choose(picked);
            e.target.value = "";
          }}
        />
        {previewUrl ? <img src={previewUrl} alt="고른 이미지" className="size-full object-cover" /> : <ImagePlus size={20} />}
      </label>
      <div>
        {previewUrl && (
          <div className="flex flex-wrap gap-2">
            {applied && (
              <Button size="sm" variant="ghost" className="min-h-10" onClick={() => setCropping(applied)}>
                <Crop size={14} />
                다시 자르기
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="min-h-10"
              onClick={() => {
                setApplied(null);
                onChange(null);
              }}
            >
              <X size={14} />
              빼기
            </Button>
          </div>
        )}
        {!previewUrl && !failed && description && <HelpText className="mt-0!">{description}</HelpText>}
        {failed && <FieldError>이 파일은 열 수 없습니다. PNG나 JPG 이미지를 골라 주세요.</FieldError>}
      </div>
      {cropping && <CropModal {...cropping} onClose={() => setCropping(null)} onApply={apply} />}
    </div>
  );
}

function CropModal({
  original,
  area,
  onClose,
  onApply,
}: CropTarget & {
  onClose: () => void;
  onApply: (original: HTMLImageElement, area: Area, pixels: Area) => void;
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [selection, setSelection] = useState<{ area: Area; pixels: Area } | null>(null);
  // Cropper는 처음 그릴 때 크기를 재므로, showModal로 창이 열린 뒤에 그려야 한다
  const [opened, setOpened] = useState(false);
  useEffect(() => setOpened(true), []);

  const changeZoom = (next: number) => setZoom(Math.min(MAX_ZOOM, Math.max(1, next)));

  return (
    <Modal
      title="이미지 자르기"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button disabled={!selection} onClick={() => selection && onApply(original, selection.area, selection.pixels)}>
            적용
          </Button>
        </>
      }
    >
      <div className="relative mx-auto aspect-square max-w-72 overflow-hidden rounded-lg bg-bg">
        {opened && (
          <Cropper
            image={original.src}
            aspect={1}
            cropShape="round"
            showGrid={false}
            objectFit="cover"
            maxZoom={MAX_ZOOM}
            crop={position}
            zoom={zoom}
            initialCroppedAreaPercentages={area}
            onCropChange={setPosition}
            onZoomChange={setZoom}
            onCropComplete={(croppedArea, pixels) => setSelection({ area: croppedArea, pixels })}
          />
        )}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" variant="ghost" className="min-h-10" aria-label="작게" onClick={() => changeZoom(zoom - ZOOM_STEP)}>
          <Minus size={16} />
        </Button>
        <input
          type="range"
          aria-label="크기"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="h-10 min-w-0 flex-1 cursor-pointer accent-primary"
        />
        <Button size="sm" variant="ghost" className="min-h-10" aria-label="크게" onClick={() => changeZoom(zoom + ZOOM_STEP)}>
          <Plus size={16} />
        </Button>
      </div>
      <p className="mt-2 text-center text-xs text-fg-muted">그림을 끌어서 위치를 맞추세요.</p>
    </Modal>
  );
}
