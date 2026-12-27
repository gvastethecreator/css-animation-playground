import { useWords } from '@/components/Language';
import { Box, UploadCloud } from 'lucide-react';

interface Props {
  kind: 'image' | 'model';
  onSwitchToThreeJs?: () => void;
}

export function StagePrompt({ kind, onSwitchToThreeJs }: Props) {
  const { word } = useWords();
  const model = kind === 'model';
  return (
    <button
      className="stage-prompt"
      onClick={onSwitchToThreeJs ?? (() => document.getElementById('media-file')?.click())}
    >
      {onSwitchToThreeJs ? <Box aria-hidden /> : <UploadCloud aria-hidden />}
      <span aria-hidden>
        {onSwitchToThreeJs
          ? word('Preview your 3D model')
          : model
            ? word('Drop a GLB or GLTF here')
            : word('Drop an image or WebM here')}
      </span>
      <strong>
        {onSwitchToThreeJs
          ? word('Switch to Three.js')
          : model
            ? word('Choose a model')
            : word('Choose an image or video')}
      </strong>
    </button>
  );
}
