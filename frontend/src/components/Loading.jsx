import { SixDotOrbit } from './BentoMotion.jsx';

export default function Loading({ label = '正在装载工作台…' }) {
  return (
    <div className="bn-canvas grid min-h-screen place-items-center p-6">
      <div className="bn-card flex flex-col items-center gap-3 px-8 py-6">
        <SixDotOrbit />
        <p className="text-sm font-semibold text-[#121214]">{label}</p>
      </div>
    </div>
  );
}
