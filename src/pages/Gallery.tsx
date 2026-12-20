import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import LazyImage from "@/components/LazyImage";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { usePageMeta } from "@/hooks/usePageMeta";

// Dynamically import all images from the gallery folder
const galleryImages = import.meta.glob<{ default: string }>(
  "@/assets/gallery/*.(jpg|jpeg|png|webp|gif)",
  { eager: true },
);

const formatPhotoTitle = (name: string) => {
  const clean = name.replace(/^[\d_-]+/, "").replace(/[-_]+/g, " ");
  if (!clean) return "Photo";
  return clean
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
};

const getNumericOrder = (name: string) => {
  const match = name.match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
};

const IMAGES = Object.entries(galleryImages)
  .map(([path, module]) => {
    const rawName = path.split("/").pop()?.split(".")[0] || "Photo";
    return {
      src: module.default,
      name: rawName,
      title: formatPhotoTitle(rawName),
      order: getNumericOrder(rawName),
    };
  })
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

const Gallery = () => {
  usePageMeta({
    title: "Photography Gallery",
    description:
      "Casual photography gallery by Karan Gholap, featuring mobile-shot moments and visual snapshots.",
    path: "/gallery",
  });

  const images = IMAGES;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    setSearchParams({ photo: images[index].name });
  };

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
    setSearchParams({});
  }, [setSearchParams]);

  const goToPrevious = useCallback(() => {
    if (selectedIndex !== null) {
      const newIndex =
        selectedIndex === 0 ? images.length - 1 : selectedIndex - 1;
      setSelectedIndex(newIndex);
      setSearchParams({ photo: images[newIndex].name });
    }
  }, [selectedIndex, images, setSearchParams]);

  const goToNext = useCallback(() => {
    if (selectedIndex !== null) {
      const newIndex =
        selectedIndex === images.length - 1 ? 0 : selectedIndex + 1;
      setSelectedIndex(newIndex);
      setSearchParams({ photo: images[newIndex].name });
    }
  }, [selectedIndex, images, setSearchParams]);

  // Deep-link: auto-open lightbox from ?photo= param
  useEffect(() => {
    const photoParam = searchParams.get("photo");
    if (photoParam && images.length > 0) {
      const index = images.findIndex((img) => img.name === photoParam);
      if (index !== -1 && selectedIndex !== index) {
        setSelectedIndex(index);
      }
    }
    // Only run on mount / param change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, images.length]);

  // Sync native modal <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedIndex]);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;

    const url = `${window.location.origin}/gallery?photo=${images[selectedIndex].name}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Photo: ${images[selectedIndex].title}`,
          url,
        });
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({
        title: "Link copied!",
        description: "Photo link has been copied to your clipboard.",
      });
    }
  };

  // Touch/swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;

    const deltaX = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(deltaX) > minSwipeDistance) {
      if (deltaX > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Arrow-key navigation while modal lightbox is open (Esc is handled natively by <dialog>)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, goToPrevious, goToNext]);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="w-full max-w-2xl mx-auto px-6">
          <Navigation />
        </div>

        <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-6 sm:py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-serif font-bold mb-4">Casual Photography</h1>
            <p className="text-muted-foreground leading-relaxed">
              When I’m not developing, I enjoy capturing casual photography
              with my{" "}
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  >
                    <Badge
                      variant="outline"
                      className="hover:bg-primary/10 transition-colors text-sm px-2 py-1"
                    >
                      Nothing Phone 3a
                    </Badge>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      Camera Specs (TrueLens Engine 3.0)
                    </h3>

                    <div className="space-y-3 text-xs">
                      {/* Wide Camera */}
                      <div className="space-y-1 pb-2 border-b border-border/50">
                        <h4 className="font-semibold uppercase text-muted-foreground">
                          Wide-Angle
                        </h4>
                        <div className="flex justify-between">
                          <span>50 MP</span>
                          <span className="text-muted-foreground">
                            Samsung GN9
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>24mm</span>
                          <span className="text-muted-foreground">
                            f/1.88
                          </span>
                        </div>
                        <div className="text-muted-foreground">OIS + EIS</div>
                      </div>

                      {/* Telephoto Camera */}
                      <div className="space-y-1 pb-2 border-b border-border/50">
                        <h4 className="font-semibold uppercase text-muted-foreground">
                          Telephoto
                        </h4>
                        <div className="flex justify-between">
                          <span>50 MP</span>
                          <span className="text-muted-foreground">
                            Samsung J95
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>50mm</span>
                          <span className="text-muted-foreground">f/2.0</span>
                        </div>
                        <div className="text-muted-foreground">
                          2x Optical / 30x Digital
                        </div>
                      </div>

                      {/* Ultra Wide Camera */}
                      <div className="space-y-1">
                        <h4 className="font-semibold uppercase text-muted-foreground">
                          Ultra-Wide
                        </h4>
                        <div className="flex justify-between">
                          <span>8 MP</span>
                          <span className="text-muted-foreground">
                            Sony IMX 366
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>15mm</span>
                          <span className="text-muted-foreground">f/2.2</span>
                        </div>
                        <div className="text-muted-foreground">
                          120° FOV / EIS
                        </div>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              , there's something uniquely rewarding about slowing down and
              preserving everyday moments.
            </p>
          </div>
          {images.length > 0 ? (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-4">
              {images.map((image, index) => (
                <div key={image.name} className="break-inside-avoid mb-4">
                  <button
                    type="button"
                    onClick={() => openLightbox(index)}
                    aria-label={`View photo: ${image.title}`}
                    className="block w-full text-left rounded-lg overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
                  >
                    <LazyImage
                      src={image.src}
                      alt={image.title}
                      containerClassName="rounded-lg bg-muted min-h-[120px]"
                      className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Camera className="h-12 w-12 mb-4 opacity-50" />
              <p>No photos yet. Add images to the gallery folder.</p>
            </div>
          )}
        </main>

        <div className="w-full max-w-2xl mx-auto px-6">
          <Footer />
        </div>
      </div>

      {/* Native modal lightbox dialog (handles Esc, inert background, focus trap & return) */}
      <dialog
        ref={dialogRef}
        aria-label={selectedIndex !== null ? `Photo viewer: ${images[selectedIndex].title}` : "Photo viewer"}
        {...({ closedby: "any" } as Record<string, string>)}
        onCancel={(e) => {
          e.preventDefault();
          closeLightbox();
        }}
        onClose={() => {
          if (selectedIndex !== null) closeLightbox();
        }}
        onClick={(e) => {
          // Click on the dialog backdrop area closes lightbox (works even where closedby is unsupported)
          if (e.target === e.currentTarget) {
            closeLightbox();
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="gallery-lightbox fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-black/95 p-0 border-0 text-white backdrop:bg-black/95"
      >
        {selectedIndex !== null && (
          <div
            className="relative flex h-full w-full items-center justify-center"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            {/* Top-right buttons: Download + Share + Close */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <a
                href={images[selectedIndex].src}
                download={`${images[selectedIndex].name}.webp`}
                onClick={(e) => e.stopPropagation()}
                className="p-2 text-white/70 hover:text-white transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                aria-label="Download photo"
              >
                <Download className="h-6 w-6" />
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="p-2 text-white/70 hover:text-white transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                aria-label="Share photo"
              >
                <Share2 className="h-6 w-6" />
              </button>
              <button
                type="button"
                autoFocus
                onClick={closeLightbox}
                className="p-2 text-white/70 hover:text-white transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                aria-label="Close lightbox"
              >
                <X className="h-8 w-8" />
              </button>
            </div>

            {/* Previous button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToPrevious();
              }}
              className="absolute left-4 p-2 text-white/70 hover:text-white transition-colors z-10 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-10 w-10" />
            </button>

            {/* Next button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              className="absolute right-4 p-2 text-white/70 hover:text-white transition-colors z-10 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              aria-label="Next photo"
            >
              <ChevronRight className="h-10 w-10" />
            </button>

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.img
                key={selectedIndex}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                src={images[selectedIndex].src}
                alt={images[selectedIndex].title}
                className="max-h-[85vh] max-w-[90vw] object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </AnimatePresence>

            {/* Image caption & counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-white/90 text-sm">
              <p className="font-medium">{images[selectedIndex].title}</p>
              <span className="text-xs text-white/60">
                {selectedIndex + 1} / {images.length}
              </span>
            </div>
          </div>
        )}
      </dialog>
    </PageTransition>
  );
};

export default Gallery;
