import { useWords } from '@/components/Language';
import React from 'react';
import { StageStyle, TransformState } from '../types';
import StageLayers from './StageLayers';

interface StageCardProps {
  transforms: TransformState;
  isExploded: boolean;
  isAdjusting: boolean;
  isPlaying: boolean;
  style: StageStyle['card'];
  showStageUI: boolean;
  willChangeString: string;
  onClick?: () => void;
  imageDataUrl?: string | null;
}

const defaultCardImage = `${import.meta.env.BASE_URL}samples/paper-mechanism.webp`;

const StageCard = React.forwardRef<HTMLDivElement, StageCardProps>(
  (
    { transforms, isExploded, isAdjusting, isPlaying, style, showStageUI, willChangeString, onClick, imageDataUrl },
    ref,
  ) => {
    const { word } = useWords();
    return (
      <StageLayers
        ref={ref}
        transforms={transforms}
        isExploded={isExploded}
        isAdjusting={isAdjusting}
        isPlaying={isPlaying}
        className="w-[300px] h-[380px] stage-card"
        layerGap={50}
        showStageUI={showStageUI}
        willChangeString={willChangeString}
        onClick={onClick}
      >
        <div className="card-back" style={{ background: style.base }}>
          CSS 3D
        </div>
        <div className="card-paper" />
        <img src={imageDataUrl || defaultCardImage} alt={word('Paper mechanism')} draggable={false} />
        <div className="card-caption">{isExploded ? word('Paper mechanism') : ''}</div>
        <div className="card-frame" />
      </StageLayers>
    );
  },
);
export default StageCard;
