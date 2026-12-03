// Filtros de tinta globais da página (index.html), usados pela arte e pelos títulos.
export const DEFS = `<svg class="defs" style="position:absolute;width:0;height:0" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <!-- borda irregular de pincel -->
    <filter id="f-rough" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- texto com tinta "comida" pelo papel -->
    <filter id="f-text" x="-5%" y="-10%" width="110%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="6" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- pincel seco: listras de cerdas -->
    <filter id="f-dry" x="-5%" y="-40%" width="110%" height="180%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="3" seed="8" result="streak"/>
      <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -0.5" result="mask"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="2" result="n2"/>
      <feDisplacementMap in="SourceGraphic" in2="n2" scale="22" xChannelSelector="R" yChannelSelector="G" result="disp"/>
      <feComposite in="disp" in2="mask" operator="in"/>
    </filter>
    <!-- água da cascata: bordas bem irregulares -->
    <filter id="f-falls" x="-60%" y="-5%" width="220%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06 0.012" numOctaves="3" seed="21" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- respingos que se fundem -->
    <filter id="f-goo" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="5" result="n"/>
      <feDisplacementMap in="g" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- a névoa verde -->
    <filter id="f-blight" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
      <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10" result="g"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" seed="11" result="n"/>
      <feDisplacementMap in="g" in2="n" scale="44" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <linearGradient id="g-wing" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#f6f1e4"/><stop offset=".55" stop-color="#ece4d2"/><stop offset="1" stop-color="#16130f"/>
    </linearGradient>
  </defs>
</svg>`;
