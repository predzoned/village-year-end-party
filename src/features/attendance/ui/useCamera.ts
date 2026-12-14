import { useEffect, useRef, useState } from "react";

const PHOTO_WIDTH = 960;
const JPEG_QUALITY = 0.85;

type CameraState =
  | { kind: "starting" }
  | { kind: "ready" }
  | { kind: "unavailable"; reason: string };

function reasonFor(error: unknown): string {
  switch (error instanceof Error ? error.name : "") {
    case "NotAllowedError":
      return "The camera is blocked. Allow the camera for this app in Chrome, then try again.";
    case "NotFoundError":
      return "No camera was found on this computer.";
    case "NotReadableError":
      return "Another app is using the camera. Close that app, then try again.";
    default:
      return "The camera did not start. Try again.";
  }
}

function openCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices) {
    return Promise.reject(new DOMException("", "NotFoundError"));
  }
  return navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  });
}

function stopCamera(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [camera, setCamera] = useState<CameraState>({ kind: "starting" });

  useEffect(() => {
    let isClosed = false;
    let openStream: MediaStream | null = null;

    openCamera()
      .then((stream) => {
        if (isClosed) {
          stopCamera(stream);
          return;
        }
        openStream = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch((error: unknown) => {
        if (!isClosed) {
          setCamera({ kind: "unavailable", reason: reasonFor(error) });
        }
      });

    return () => {
      isClosed = true;
      if (openStream) stopCamera(openStream);
    };
  }, []);

  // The camera can be open before its first picture arrives; a photo taken in between would be empty.
  function markReady(): void {
    setCamera({ kind: "ready" });
  }

  function takePhoto(): string | null {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(PHOTO_WIDTH, video.videoWidth);
    canvas.height = Math.round(
      (canvas.width * video.videoHeight) / video.videoWidth,
    );
    canvas
      .getContext("2d")
      ?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  }

  return { videoRef, camera, markReady, takePhoto };
}
