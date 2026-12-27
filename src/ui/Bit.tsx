/** Bit, the walking keycap. Original artwork for this project. */
export function BitShape({ outfit = 'none', happy = true }: { outfit?: string; happy?: boolean }) {
  return (
    <g>
      <path d="M34 78v12h-5M62 78v12h5" fill="none" stroke="#35204a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="14" y="20" width="68" height="62" rx="15" fill="#35204a" />
      <rect x="20" y="22" width="56" height="48" rx="11" fill="#fff" />
      <circle cx="38" cy="43" r="4.6" fill="#35204a" /><circle cx="58" cy="43" r="4.6" fill="#35204a" />
      <circle cx="30" cy="53" r="4" fill="#ff9d8a" /><circle cx="66" cy="53" r="4" fill="#ff9d8a" />
      <path d={happy ? 'M40 53q8 8 16 0' : 'M42 56h12'} fill="none" stroke="#35204a" stroke-width="3.6" stroke-linecap="round" />
      {outfit === 'leaf' && <g><path d="M48 21Q30 20 27 3q20-2 21 18z" fill="#2f9e4f" /><path d="M48 21q2-17 22-15-3 16-22 15z" fill="#5cc26a" /></g>}
      {outfit === 'scarf' && <g fill="#e8452f"><rect x="12" y="66" width="72" height="11" rx="5.5" /><path d="M62 72h12v20l-6-4-6 4z" /></g>}
      {outfit === 'crown' && <g>{[22, 35, 48, 61, 74].map((x, i) => <g key={x}><circle cx={x} cy={i % 2 ? 17 : 20} r="7" fill={['#ff6b57', '#fff', '#b18cff', '#fff', '#ff6b57'][i]} stroke="#35204a" stroke-width="1.5" /><circle cx={x} cy={i % 2 ? 17 : 20} r="2.6" fill="#ffc62e" /></g>)}</g>}
      {outfit === 'glasses' && <g fill="#ffc62e" stroke="#35204a" stroke-width="2" stroke-linejoin="round">{[38, 58].map((x) => <path key={x} transform={`translate(${x} 43)`} d="M0-11 3-4 11-3 5 3 7 11 0 7-7 11-5 3-11-3-3-4z" />)}</g>}
    </g>
  );
}

export const Bit = ({ outfit, size = 96, happy }: { outfit?: string; size?: number; happy?: boolean }) => (
  <svg class="bit" viewBox="0 0 96 96" width={size} height={size} aria-hidden="true" focusable="false"><BitShape outfit={outfit} happy={happy} /></svg>
);
