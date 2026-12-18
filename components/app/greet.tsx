/** Thẻ chào màu chủ đạo ở đầu trang chủ. */
export function Greet({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="relative flex flex-col gap-3.5 overflow-hidden rounded-[18px] bg-primary p-5 text-white @min-[640px]/app:rounded-[20px] @min-[640px]/app:p-6">
      <svg viewBox="0 0 600 300" preserveAspectRatio="xMaxYMax slice" aria-hidden fill="none" stroke="#73A66C" strokeWidth="3" className="absolute -right-10 -bottom-2.5 h-[120%] w-[62%] opacity-35 [mask-image:linear-gradient(90deg,transparent_18%,#000_70%)] @min-[640px]/app:opacity-60">
        <path d="M0 300C160 180 420 170 600 250M60 300C210 205 430 200 600 275M130 300C260 232 440 228 600 298M0 262C170 138 420 130 600 215M20 222C190 100 420 92 600 178M70 172C220 66 420 58 600 138" />
      </svg>
      <div className="relative">
        <h1 className="text-[22px] leading-tight font-bold tracking-tight @min-[640px]/app:text-[25px]">{title}</h1>
        <p className="mt-1 max-w-[54ch] text-[#dfebdf]">{children}</p>
      </div>
      {actions && <div className="relative flex flex-wrap gap-2.5 [&_[data-variant=outline]]:border-[#9fc09f] [&_[data-variant=outline]]:bg-transparent [&_[data-variant=outline]]:text-white">{actions}</div>}
    </div>
  );
}
