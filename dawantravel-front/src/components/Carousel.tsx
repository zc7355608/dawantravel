import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  images: string[];
  alt?: string;
  className?: string;
  autoPlay?: boolean;
  interval?: number;
}

export function Carousel({ images, alt, className, autoPlay = true, interval = 4000 }: Props) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  const scrollPrev = useCallback(() => embla?.scrollPrev(), [embla]);
  const scrollNext = useCallback(() => embla?.scrollNext(), [embla]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on('select', onSelect);
    onSelect();
  }, [embla]);

  useEffect(() => {
    if (!autoPlay || !embla) return;
    const id = setInterval(() => embla.scrollNext(), interval);
    return () => clearInterval(id);
  }, [embla, autoPlay, interval]);

  if (!images || images.length === 0) {
    return (
      <div className={cn('flex aspect-[16/9] items-center justify-center bg-gray-100 text-gray-400', className)}>
        暂无图片
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      <div className="overflow-hidden rounded-lg" ref={emblaRef}>
        <div className="flex">
          {images.map((src, i) => (
            <div key={i} className="min-w-0 flex-[0_0_100%]">
              <img src={src} alt={alt ?? `image-${i}`} className="aspect-[16/9] w-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => embla?.scrollTo(i)}
                className={cn('h-1.5 rounded-full transition-all', i === selected ? 'w-6 bg-white' : 'w-1.5 bg-white/50')}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
