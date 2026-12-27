import { useWords } from '@/components/Language';
import React from 'react';
import { StageMediaType, TransformState } from '../types';
import StageLayers from './StageLayers';

interface StageImageProps {
  transforms: TransformState;
  isAdjusting: boolean;
  isPlaying: boolean;
  imageDataUrl: string;
  mediaType: StageMediaType | null;
  onError?: () => void;
  reduced?: boolean;
  showStageUI: boolean;
  willChangeString: string;
  isExploded: boolean; // Added for StageLayers
  onClick?: () => void;
}

const StageImage = React.forwardRef<HTMLDivElement, StageImageProps>(
  (
    {
      transforms,
      isAdjusting,
      isPlaying,
      imageDataUrl,
      mediaType,
      onError,
      reduced,
      showStageUI,
      willChangeString,
      isExploded,
      onClick,
    },
    ref,
  ) => {
    const { word } = useWords();
    const video = React.useRef<HTMLVideoElement>(null);
    React.useEffect(() => {
      if (!video.current || !reduced) return;
      if (!isPlaying) video.current.pause();
      else void video.current.play().catch(() => {});
    }, [reduced, isPlaying, imageDataUrl]);
    const mediaStyle: React.CSSProperties = {
      width: `${transforms.imageWidth}px`,
      maxWidth: 'initial',
      maxHeight: 'initial',
      borderRadius: 'inherit', // Inherit border radius from the container
    };

    return (
      <StageLayers
        ref={ref}
        transforms={transforms}
        isExploded={isExploded}
        isAdjusting={isAdjusting}
        isPlaying={isPlaying}
        showStageUI={showStageUI}
        willChangeString={willChangeString}
        layerGap={0} // Image is a single layer
        className="w-auto h-auto"
        sizeFromFirstLayer
        onClick={onClick}
      >
        <div onMouseDown={(e) => e.stopPropagation()} className="overflow-hidden" style={{ borderRadius: 'inherit' }}>
          {mediaType === 'video' ? (
            <video
              src={imageDataUrl}
              ref={video}
              autoPlay={!reduced || isPlaying}
              onError={onError}
              loop
              muted
              playsInline
              className="w-auto h-auto object-contain drop-shadow-2xl"
              style={mediaStyle}
            />
          ) : (
            <img
              src={imageDataUrl}
              alt={word('User uploaded content')}
              onError={onError}
              className="w-auto h-auto object-contain drop-shadow-2xl"
              style={mediaStyle}
            />
          )}
        </div>
      </StageLayers>
    );
  },
);

export default StageImage;
