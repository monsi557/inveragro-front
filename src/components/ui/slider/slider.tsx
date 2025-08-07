import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn, slideVariants } from "@/utils";

import type { ImageSliderProps } from "@/types";

export default function ImageSlider(props: ImageSliderProps) {
  //  Props
  const { images, children, overlay, overlayClassName, className, autoplay, direction } = props;

  // State
  const [_isLoading, setIsLoading] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [loadedImages, setLoadedImages] = useState<Array<string>>([]);

  // Functions
  function handleNext() {
    setCurrentIndex((prev) => (prev + 1 === images.length ? 0 : prev + 1));
  }

  function handlePrev() {
    setCurrentIndex((prev) => (prev - 1 < 0 ? images.length - 1 : prev - 1));
  }

  function handleKeyDown({ key }: KeyboardEvent) {
    if (key === "ArrowRight") handleNext();
    else if (key === "ArrowLeft") handlePrev();
  }

  function LoadImages() {
    setIsLoading(true);
    const loadPromises = images.map((image) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = image;
        img.onload = () => resolve(image);
        img.onerror = reject;
      });
    });

    Promise.all(loadPromises)
      .then((loadedImages) => {
        setLoadedImages(loadedImages as string[]);
        setIsLoading(false);
      })
      .catch((error) => console.error("Failed to load images", error));
  }

  useEffect(() => LoadImages(), []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);

    // autoplay
    let interval: any;
    if (autoplay) interval = setInterval(() => handleNext(), 5000);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearInterval(interval);
    };
  }, []);

  const areImagesLoaded = loadedImages.length > 0;

  return (
    <div
      style={{ perspective: "1000px" }}
      className={cn("overflow-hidden h-full w-full relative flex items-center justify-center", className)}
    >
      {areImagesLoaded && children}
      {areImagesLoaded && overlay && <div className={cn("absolute inset-0 bg-black/60 z-40", overlayClassName)} />}

      {areImagesLoaded && (
        <AnimatePresence>
          <motion.img
            initial="initial"
            animate="visible"
            key={currentIndex}
            variants={slideVariants}
            src={loadedImages[currentIndex]}
            exit={direction === "up" ? "upExit" : "downExit"}
            className="absolute inset-0 object-cover object-center w-full h-full image"
          />
        </AnimatePresence>
      )}
    </div>
  );
}
