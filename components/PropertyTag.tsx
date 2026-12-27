import { useWords } from '@/components/Language';
import { axisOf, ac, label, kindOf, type Property } from '../utils/tones';
import { KindIcon } from './KindIcon';
interface Props {
  k: Property;
  size?: number;
}
export function PropertyTag({ k, size = 15 }: Props) {
  const { term } = useWords();
  const axis = axisOf(k);
  return (
    <span className="tag">
      <KindIcon kind={kindOf(k)} size={size} />
      {axis ? (
        <>
          {term(label(k)).slice(0, -1)}
          <b style={{ color: ac(k) }}>{axis}</b>
        </>
      ) : (
        term(label(k))
      )}
    </span>
  );
}
