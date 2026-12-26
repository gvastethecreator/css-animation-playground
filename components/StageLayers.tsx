import React from 'react';
import { TransformState } from '../types';
import { getTransformString, getFilterString } from '../utils/styleUtils';

interface StageLayersProps {
  transforms: TransformState;
  isExploded: boolean;
  isAdjusting: boolean;
  isPlaying: boolean;
  children: React.ReactNode;
  className?: string;
  layerGap?: number;
  showStageUI: boolean;
  willChangeString: string;
  sizeFromFirstLayer?: boolean;
  onClick?: () => void;
}

const StageLayers = React.forwardRef<HTMLDivElement, StageLayersProps>(
  (
    {
      transforms,
      isExploded,
      isAdjusting,
      isPlaying,
      children,
      className = '',
      layerGap = 20,

      willChangeString,
      sizeFromFirstLayer = false,
      onClick,
    },
    ref,
  ) => {
    const targetStyle: React.CSSProperties = {
      transform: getTransformString(transforms),
      transformOrigin: `${transforms.transformOriginX}% ${transforms.transformOriginY}% ${transforms.transformOriginZ}px`,
      opacity: transforms.opacityEnabled ? transforms.opacity : 1,
      filter: getFilterString(transforms),
      borderRadius: transforms.borderRadiusEnabled ? `${transforms.borderRadius}px` : '0px',
      willChange: isPlaying ? willChangeString : 'auto',
    };

    const transitionClass =
      !isAdjusting && !isPlaying ? 'transition-[transform,filter,opacity,border-radius] duration-300 ease-out' : '';
    const explodeTransitionClass = 'transition-transform duration-500 ease-in-out';

    const layers = React.Children.toArray(children);
    const midIndex = Math.floor(layers.length / 2);

    return (
      <div
        ref={ref}
        className={`absolute left-1/2 pointer-events-auto top-1/2 -translate-x-1/2 -translate-y-1/2 preserve-3d ${className} ${transitionClass}`}
        style={targetStyle}
        onClick={onClick}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {layers.map((child, index) => {
          const zOffset = isExploded ? (index - midIndex) * layerGap : 0;
          const positionClass = sizeFromFirstLayer && index === 0 ? 'relative' : 'absolute inset-0';
          return (
            <div
              key={index}
              className={`${positionClass} preserve-3d ${explodeTransitionClass}`}
              style={{ transform: `translateZ(${zOffset}px)` }}
            >
              {child}
            </div>
          );
        })}
      </div>
    );
  },
);

export default StageLayers;
