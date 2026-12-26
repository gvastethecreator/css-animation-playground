import React from 'react';
import { TransformState } from '../types';
import { UploadCloud, VenetianMask } from 'lucide-react';
import StageLayers from './StageLayers';
import { useStageDragHandlers } from '../hooks/useStageDragHandlers';

interface StageModelProps {
  transforms: TransformState;
  isAdjusting: boolean;
  isPlaying: boolean;
  modelDataUrl: string | null;
  onFileChange: (file: File) => void;
  showStageUI: boolean;
  willChangeString: string;
  isExploded: boolean; // Added for StageLayers
  onClick?: () => void;
  onSwitchToThreeJs?: () => void;
}

const StageModel = React.forwardRef<HTMLDivElement, StageModelProps>(
  (
    {
      transforms,
      isAdjusting,
      isPlaying,
      modelDataUrl,
      onFileChange,
      showStageUI,
      willChangeString,
      isExploded,
      onClick,
      onSwitchToThreeJs,
    },
    ref,
  ) => {
    const { isDraggingOver, handleDragEnter, handleDragLeave, handleDragOver, handleDrop } =
      useStageDragHandlers(onFileChange);

    return (
      <StageLayers
        ref={ref}
        transforms={transforms}
        isExploded={isExploded}
        isAdjusting={isAdjusting}
        isPlaying={isPlaying}
        showStageUI={showStageUI}
        willChangeString={willChangeString}
        layerGap={0} // Model is a single layer
        className="w-auto h-auto"
        sizeFromFirstLayer
        onClick={onClick}
      >
        {modelDataUrl ? (
          <div className="w-80 h-80 rounded-xl border-2 border-dashed border-neutral-700 bg-neutral-900/50 flex flex-col items-center justify-center text-center p-4">
            <VenetianMask size={48} className="text-neutral-600" />
            <p className="mt-4 font-bold text-lg text-neutral-500">3D Model View</p>
            <p className="mt-1 text-sm text-neutral-600">
              This element is only visible with the <b className="text-neutral-400">Three.js</b> engine.
            </p>
            {onSwitchToThreeJs && (
              <button
                type="button"
                className="mt-3 px-3 py-1.5 rounded-lg text-sm bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
                onClick={(event) => {
                  event.stopPropagation();
                  onSwitchToThreeJs();
                }}
                onMouseDown={(event) => event.stopPropagation()}
              >
                Switch to Three.js
              </button>
            )}
          </div>
        ) : (
          <label
            htmlFor="stage-file-upload-model"
            className={`w-80 h-80 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${isDraggingOver ? 'border-neutral-500 bg-neutral-500/10' : 'border-neutral-700 bg-neutral-900/50 hover:border-neutral-500'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <UploadCloud
              size={48}
              className={`transition-colors ${isDraggingOver ? 'text-neutral-400' : 'text-neutral-600'}`}
            />
            <p
              className={`mt-4 font-bold text-lg transition-colors ${isDraggingOver ? 'text-neutral-300' : 'text-neutral-500'}`}
            >
              Drop 3D Model here
            </p>
            <p className={`mt-1 text-sm transition-colors ${isDraggingOver ? 'text-neutral-400' : 'text-neutral-600'}`}>
              (.glb, .gltf)
            </p>
            <input
              id="stage-file-upload-model"
              type="file"
              className="hidden"
              onChange={(e) => e.target.files && onFileChange(e.target.files[0])}
              accept=".gltf,.glb"
            />
          </label>
        )}
      </StageLayers>
    );
  },
);

export default StageModel;
