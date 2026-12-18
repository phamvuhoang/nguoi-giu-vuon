// Đường vẽ lấy nguyên từ thiết kế (00_core.js).
const P=(d,f,s,w)=>({d,f:f||'none',s:s||'none',w:w||0});
const ci=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const sky=(a,b,c)=>[P('M0 0H160V120H0Z',a||'#D9E7E6'),P('M0 62C30 40 58 52 84 44S134 30 160 46V120H0Z',b||'#A9C5A8'),P('M0 76C34 60 66 72 98 64S142 60 160 66V120H0Z',c||'#86AC80')];
const gnd=f=>P('M0 84C40 76 110 78 160 84V120H0Z',f);
const bush=(c,d)=>{const o=[];[[18,92,9],[46,90,9],[76,89,9],[106,90,9],[136,92,9],[6,108,12],[40,107,12],[76,106,12],[112,107,12],[148,108,12]].forEach(([x,y,r])=>o.push(P(ci(x,y,r),c)));if(d)[[14,90],[22,95],[44,87],[50,93],[73,87],[80,92],[104,88],[110,93],[134,89],[140,95],[0,104],[10,110],[35,104],[45,110],[71,102],[81,109],[106,104],[117,110],[143,105],[153,111]].forEach(([x,y])=>o.push(P(ci(x,y,1.9),'#B5402A')));return o};
const per=(x,y,c,h)=>[P(ci(x,y-20,5.5),'#C98F63'),P(`M${x-9} ${y-21}Q${x} ${y-33} ${x+9} ${y-21}Z`,h||'#E9D6A3'),P(`M${x-7} ${y}V${y-11}Q${x} ${y-17} ${x+7} ${y-11}V${y}Z`,c),P(`M${x-4} ${y}V${y+10}M${x+4} ${y}V${y+10}`,0,'#3A4A41',4)];

const ART = {
  gate: [...sky(),gnd('#A79B76'),P('M36 100V52M124 100V52',0,'#59483A',8),P('M40 60H120V94H40ZM53 60V94M67 60V94M80 60V94M93 60V94M107 60V94',0,'#35513F',3),P('M74 74H86V84H74Z','#E9AB45')],
  people: [...sky(),gnd('#8C7A52'),...bush('#3E7A4B',1),...per(40,92,'#1F5673'),...per(84,94,'#B4553A'),...per(124,92,'#E9AB45')],
};

export function Art({ name }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="size-full">
      {ART[name].map((p, i) => (
        <path key={i} d={p.d} fill={p.f} stroke={p.s} strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="size-8 shrink-0 @min-[640px]/app:size-9">
      <rect width="40" height="40" rx="11" fill="#245D40" />
      <path d="M6 31c8-7 20-7 28 0M9 35.5c7-5 15-5 22 0" fill="none" stroke="#73A66C" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 26V13" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 19c-6 0-9.5-3.5-9.5-9 6 0 9.5 3.5 9.5 9Z" fill="#fff" />
      <path d="M20 16c0-5 3-8 8.5-8 0 5-3 8-8.5 8Z" fill="#E9AB45" />
    </svg>
  );
}
