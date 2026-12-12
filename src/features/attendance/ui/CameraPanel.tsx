"use client";

import { CameraIcon } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/kernel/ui/alert";
import { Button } from "@/kernel/ui/button";
import { useCamera } from "./useCamera";

type CameraPanelProps = {
  isSaving: boolean;
  onAccept: (jpegDataUrl: string) => void;
  onRetryCamera: () => void;
};

export function CameraPanel({
  isSaving,
  onAccept,
  onRetryCamera,
}: CameraPanelProps) {
  const { videoRef, camera, markReady, takePhoto } = useCamera();
  const [jpegDataUrl, setJpegDataUrl] = useState<string | null>(null);

  if (camera.kind === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <Alert variant="destructive">
          <AlertTitle>The camera is not available</AlertTitle>
          <AlertDescription>
            {camera.reason} The family stays checked in; the photo can be taken
            later from the attendance list.
          </AlertDescription>
        </Alert>
        <Button size="xl" variant="outline" onClick={onRetryCamera}>
          Try the camera again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-4/3 w-full max-w-xl overflow-hidden rounded-2xl bg-pine">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedData={markReady}
          className="size-full object-cover"
        />
        {jpegDataUrl ? (
          // biome-ignore lint/performance/noImgElement: a photo still in memory has no address for next/image to load
          <img
            src={jpegDataUrl}
            alt="The family, as it was just taken"
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
      </div>
      <div className="flex gap-3">
        {jpegDataUrl ? (
          <>
            <Button
              size="xl"
              disabled={isSaving}
              onClick={() => onAccept(jpegDataUrl)}
            >
              {isSaving ? "Saving…" : "Use this photo"}
            </Button>
            <Button
              size="xl"
              variant="outline"
              disabled={isSaving}
              onClick={() => setJpegDataUrl(null)}
            >
              Take it again
            </Button>
          </>
        ) : (
          <Button
            size="xl"
            disabled={camera.kind !== "ready"}
            onClick={() => setJpegDataUrl(takePhoto())}
          >
            <CameraIcon />
            {camera.kind === "ready" ? "Take photo" : "Starting the camera…"}
          </Button>
        )}
      </div>
    </div>
  );
}
