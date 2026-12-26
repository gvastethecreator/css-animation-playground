import { Box, UploadCloud } from 'lucide-react';

interface Props {
  kind: 'image' | 'model';
  onSwitchToThreeJs?: () => void;
}

export function StagePrompt({ kind, onSwitchToThreeJs }: Props) {
  const model = kind === 'model';
  return (
    <button
      className="stage-prompt"
      onClick={onSwitchToThreeJs ?? (() => document.getElementById('media-file')?.click())}
    >
      {onSwitchToThreeJs ? <Box aria-hidden /> : <UploadCloud aria-hidden />}
      <span aria-hidden>
        {onSwitchToThreeJs ? 'Preview your 3D model' : model ? 'Drop a GLB or GLTF here' : 'Drop an image or WebM here'}
      </span>
      <strong>
        {onSwitchToThreeJs ? 'Switch to Three.js' : model ? 'Choose a model' : 'Choose an image or video'}
      </strong>
    </button>
  );
}
