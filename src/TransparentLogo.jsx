import { useEffect, useState } from "react";

export default function TransparentLogo({
  src,
  alt,
  className,
  threshold = 65,
}) {
  const [processedImage, setProcessedImage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      const context = canvas.getContext("2d", {
        willReadFrequently: true,
      });

      context.drawImage(image, 0, 0);

      const imageData = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const pixels = imageData.data;

      for (let i = 0; i < pixels.length; i += 4) {
        const brightness =
          (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;

        const alpha = Math.max(
          0,
          Math.min(1, (brightness - 18) / (threshold - 18))
        );

        pixels[i + 3] = Math.round(pixels[i + 3] * alpha);
      }

      context.putImageData(imageData, 0, 0);

      if (!cancelled) {
        setProcessedImage(canvas.toDataURL("image/png"));
      }
    };

    image.onerror = () => {
      console.error("Could not load logo:", src);
    };

    image.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, threshold]);

  return (
    <img
      src={processedImage || src}
      alt={alt}
      className={className}
    />
  );
}