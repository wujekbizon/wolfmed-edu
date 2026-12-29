export default function WolfekSantaHat({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-santa-red`} x1="38" y1="8" x2="83" y2="39" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff777d" />
          <stop offset=".5" stopColor="#d93b53" />
          <stop offset="1" stopColor="#96253f" />
        </linearGradient>
      </defs>
      <path d="M33 32Q37 11 57 7q22-5 35 13l5 8q-8-4-15-8 2 6 1 14Z" fill={`url(#${id}-santa-red)`} stroke="#aa3048" strokeWidth="1" />
      <path d="M43 25q8-14 23-15m9 6q6 4 9 11" stroke="#ff9a9e" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
      <path d="M30 31q3-4 9-3 22-4 45 1 6 0 8 5l-2 5q-29-6-58 0-5-2-2-8Z" fill="#fffaf0" stroke="#e8d8c6" strokeWidth="1" />
      <path d="M35 35q25-5 50 0" stroke="#e9d8c8" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="97" cy="29" r="5.6" fill="#fffaf0" stroke="#e8d8c6" strokeWidth="1" />
      <circle cx="95.5" cy="27.5" r="2" fill="#fff" />
    </g>
  )
}
