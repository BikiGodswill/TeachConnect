import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

export default function Stars({ value = 0, size = 14 }) {
  const v = Number(value) || 0;
  return (
    <span className="inline-flex gap-0.5 text-brandyellow-500 drop-shadow-sm" role="img" aria-label={`${v.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (v >= i - 0.25 ? <FaStar key={i} size={size} /> : v >= i - 0.75 ? <FaStarHalfAlt key={i} size={size} /> : <FaRegStar key={i} size={size} className="text-ink-200" />))}
    </span>
  );
}
