// Gera docs/MATRIZ_FONTES.md a partir de src/data/matriz.js (fonte única da matriz).
import fs from 'node:fs';
import { MATRIZ } from '../src/data/matriz.js';
import { FONTES } from '../src/data/fontes.js';
import { CORRECOES_TABELA_5_3 } from '../src/sim/tabela_densidade_alcool.js';
import { LACUNAS_BEBIDAS } from '../src/rotas/indice.js';

const esc = (s) => String(s ?? '').replace(/\|/g, '\|');
let md = '# Matriz de fontes – Da Terra ao Copo\n\n';
md += 'Gerada por `node ferramentas/gerar-matriz.mjs` a partir de `src/data/matriz.js`. A mesma matriz é verificada por `tests/matriz.test.mjs` (etapas e pontos de coleta precisam existir nas rotas).\n\n';
md += 'Tipos: **REF** valor/procedimento da referência · **DID** aproximação didática · **LAC** lacuna (falta na referência) · **APOIO** relatório/lista de aluno usado só como apoio.\n\n';
md += '| Bebida | Etapa | Equipamento | Ação do aluno | Amostra (ponto) | Ensaio | Leitura | Cálculo | Decisão | Fonte (página/aba) | Tipo |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
for (const r of MATRIZ) md += `| ${[r.bebida, r.etapa, r.equip, r.acao, r.amostra, r.ensaio, r.leitura, r.calculo, r.decisao, r.fonte, r.tipo].map(esc).join(' | ')} |\n`;
md += '\n## Contagem por tipo\n\n';
const c = {}; for (const r of MATRIZ) c[r.tipo] = (c[r.tipo] || 0) + 1;
md += Object.entries(c).map(([k, v]) => `- ${k}: ${v}`).join('\n') + '\n';
md += '\n## Correções feitas na Tabela 5.3 (picnometria) – erros de digitação da fonte\n\n| % v/v | Valor na fonte | Valor usado | Motivo |\n|---|---|---|---|\n';
for (const x of CORRECOES_TABELA_5_3) md += `| ${esc(x.pv)} | ${esc(JSON.stringify(x.fonte))} | ${esc(JSON.stringify(x.usado))} | ${esc(x.motivo)} |\n`;
md += '\n## Bebidas citadas sem material suficiente para rota própria\n\n';
for (const b of LACUNAS_BEBIDAS) md += `- **${b.nome}** — onde aparece: ${b.onde}. O que há: ${b.tem}. O que falta: ${b.falta}.\n`;
md += '\n## Divergências registradas durante o desenvolvimento\n\n';
md += '- Prazo entre corte e moagem da cana: 24 h (PRÁTICA cachaça) × 36 h (aula 2 p.22).\n- Aquecimento do ABValuer: ~5 min (manual cap. 5.2) × 10 min (guia rápido).\n- Faixa do gim: 35–54 % (aula Vodka e Gin) × 33–54 % (relatório 6).\n- Tabela de chaptalização: o PDF da tabela usa °Babo/°Brix/álcool provável; a lista de exercícios (apoio) usa °Brix × 0,6 com outros valores — o app usa a tabela.\n- Babo × Brix: tabela de chaptalização (10 °Babo ↔ 10,8 °Brix) × Indupropil (1 °Brix = 0,9 °Babo).\n- ABValuer no Relatório 2 (apoio): vinho de 6,5 % medido a 1:100; o manual indica 1:10 para 2–20 % — o app marca 1:100 nessa faixa como fora do método.\n- Legislação: a consolidação MAPA na pasta é de 15/08/2019; IN 13/2005, IN 34/2012 e Decreto 6.871/2009 aparecem citados nas aulas. O app mostra as faixas como “citadas na fonte – conferir vigência”.\n';
md += '\n## Referências consultadas\n\n';
for (const [k, f] of Object.entries(FONTES)) md += `- \`${k}\` — ${f.arquivo} (${f.tipo}): ${f.nota}\n`;
md += '- Não usados: `Vinho pessoal.docx` (arquivo vazio, 0 bytes); `licensa mastrenova.pdf` (licença do software MestReNova, sem relação com bebidas); `AULA 1 BEBIDAS.docx` (só imagens com títulos, mesmo conteúdo da aula 1).\n';
fs.writeFileSync(new URL('../docs/MATRIZ_FONTES.md', import.meta.url), md);
console.log('docs/MATRIZ_FONTES.md:', MATRIZ.length, 'linhas');
