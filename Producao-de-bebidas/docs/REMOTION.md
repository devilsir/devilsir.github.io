# Reuso das cenas no Remotion

O app expõe `window.DTC` e aceita mensagens `postMessage`. O processo simulado não depende de câmera, luzes ou materiais: troque o estilo sem alterar a química.

## Parâmetros de URL

| Parâmetro | Efeito |
|---|---|
| `rota=cachaca&etapa=6` | abre a etapa (índice a partir de 0) no modo livre; se o lote estiver vazio, carrega um lote de demonstração |
| `apresentacao=1` | esconde toda a interface |
| `tema=realista\|ilustrado\|blueprint\|giz` | estilo de materiais |
| `luzes=estudio\|sol\|noite` | conjunto de luzes |
| `quadro=120&fps=30` | congela o relógio de animação nesse quadro |

## API

```js
await DTC.carregar('cerveja', 4)      // rota + etapa
DTC.apresentacao(true)
DTC.tema('ilustrado'); DTC.luzes('sol'); DTC.qualidade('alta'); DTC.corte(true)
DTC.camera({ alvo: {x:0,y:1,z:0}, raio: 4, theta: 0.5, phi: 1.1 })
DTC.operar('vaso:tina', 'aquecer', true)  // mesmos controles do painel
DTC.avancar(24)                           // horas de processo (fermentação etc.)
DTC.quadro(frame, 30)                     // renderiza exatamente esse quadro
const png = DTC.capturar()                // dataURL do quadro atual
```

Animações (bolhas, gotas, rotores, partículas nos tubos) usam o relógio de animação; em `quadro()` ele é fixado, então o mesmo quadro gera a mesma imagem (testado). Processos que estão “ligados” avançam pelo intervalo entre quadros; para cenas reprodutíveis, renderize os quadros em ordem crescente a partir do mesmo estado inicial.

## Exemplo de composição (Remotion, via iframe)

```tsx
import { AbsoluteFill, IFrame, useCurrentFrame, useVideoConfig, delayRender, continueRender } from 'remotion';
import { useEffect, useRef, useState } from 'react';

const estiloIframe: React.CSSProperties = { width: '100%', height: '100%', border: 0 };

export const CenaAlambique: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLIFrameElement>(null);
  const [h] = useState(() => delayRender('quadro'));
  useEffect(() => {
    const w = ref.current?.contentWindow; if (!w) return;
    const id = Math.random();
    const ok = (e: MessageEvent) => { if (e.data?.tipo === 'dtc:ok' && e.data.id === id) { window.removeEventListener('message', ok); continueRender(h); } };
    window.addEventListener('message', ok);
    w.postMessage({ tipo: 'dtc', metodo: 'quadro', args: [frame, fps], id }, '*');
  }, [frame]);
  return (
    <AbsoluteFill>
      <IFrame ref={ref} src="http://localhost:8765/?rota=cachaca&etapa=6&apresentacao=1&tema=ilustrado&luzes=sol" style={estiloIframe} />
    </AbsoluteFill>
  );
};
```

Para histórias com estilos diferentes, mude só `tema`/`luzes`/`camera`; para roteiros de processo, use `DTC.operar` e `DTC.avancar` antes de capturar.
