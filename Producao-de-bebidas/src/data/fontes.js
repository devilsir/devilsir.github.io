// Registro das referências usadas. "tipo" indica o peso da fonte:
// protocolo/manual/apostila/aula = fonte principal; relatorio/lista = apoio (resultado de aluno).
export const FONTES = {
  ENQ472: { arquivo: 'ENQ 472 bebidas 2023.pdf', tipo: 'plano de ensino', nota: 'Ementa e cronograma; lista bebidas da disciplina.' },
  PRAT1: { arquivo: 'aula prática 1 bebidas.pdf', tipo: 'roteiro de prática', nota: 'Brix, pH, preparo do meio e inoculação.' },
  BRIX: { arquivo: 'BRIX PRÁTICA 1.xlsx', tipo: 'planilha', nota: 'Aba Plan1: medições de °Brix e dados do mosto de cana.' },
  CHAPT: { arquivo: 'tabela chaptalização.pdf', tipo: 'tabela', nota: '°Babo × °Brix × álcool provável × kg de açúcar/100 L.' },
  AV: { arquivo: 'Protocolo - Acidez Volátil bebidas.pdf', tipo: 'protocolo', nota: 'Método Cazenave-Ferré (Tecnal), cita Portaria 76/1986.' },
  PICNO: { arquivo: 'teor alcoólico bebidas picnometria.pdf', tipo: 'roteiro de prática', nota: 'Prática 2: picnômetro, destilação simples, Tabela 5.3 e 5.4.' },
  ABV: { arquivo: 'Manual de Instruções - ABValuer.pdf', tipo: 'manual', nota: 'Manual LT2203 (págs. impressas) + guia rápido de 10 passos (1ª folha do PDF).' },
  CACH2: { arquivo: 'aula 2 matéria-prima produção cachaça.pdf', tipo: 'aula', nota: 'Cana, variedades, moagem, rendimentos.' },
  CACH3: { arquivo: 'aula 3 fermentação cachaça.pdf', tipo: 'aula', nota: 'Fatores de fermentação, fermentos.' },
  CACH4: { arquivo: 'aula 4 destilação e dimensionamento alambique.pdf', tipo: 'aula', nota: 'Frações, cobre, cálculo de cachaça e eficiência.' },
  CACH5: { arquivo: 'aula 5 envelhecimento legislação e análise cachaça.pdf', tipo: 'aula', nota: 'Envelhecimento, IN 13/2005 (citada), controle, picnometria.' },
  PRATCACH: { arquivo: 'PRÁTICA cachaça.pdf', tipo: 'roteiro de prática', nota: 'Processo de produção e cálculo da quantidade de aguardente.' },
  VINHO: { arquivo: 'aula teórica Vinhos.pdf', tipo: 'aula', nota: 'Uvas, colheita, vinificação tinto/branco/rosé, malolática, maturação.' },
  INDUP: { arquivo: 'O Manual Basico Para fazer Vinho - indupropil.pdf', tipo: 'manual (fornecedor)', nota: 'Mostímetro de Babo, densímetro, metabissulfito, levedura.' },
  SIA: { arquivo: 'apostila SIA Produção de Cerveja Artesanal.pdf', tipo: 'apostila', nota: 'Receita Cream Ale, rampa, priming, manômetro.' },
  CERVSL: { arquivo: 'Produção de Cerveja slides.pdf', tipo: 'aula', nota: 'Oxigenação, ale × lager, priming, equipamentos.' },
  LIVRO: { arquivo: 'livro cerveja.pdf', tipo: 'livro', nota: 'Hornink (2022): cevada, cultivares Embrapa, malteação (págs. do PDF).' },
  HIDAP: { arquivo: 'apostila Como Fazer Hidromel 2022.pdf', tipo: 'apostila', nota: 'Receita 5 kg mel/20 L, 15 °Brix, 70 °C/15 min.' },
  HIDAULA: { arquivo: 'AULA HIDROMEL.pdf', tipo: 'aula', nota: 'Mesmo processo da apostila; tabela de teores do Decreto 6.871/09.' },
  HIDUFPB: { arquivo: 'Hidromel — UFPB ... .pdf', tipo: 'página web (LAPBA/UFPB)', nota: 'Padrões da IN 34/2012 (citada), pH 3,7–4,0, umidade do mel.' },
  REFRI: { arquivo: 'aula refrigerantes ENQ 472.pdf', tipo: 'aula', nota: 'Slides em imagem; numeração = ordem das imagens no PDF (≈ página).' },
  REFRIPRAT: { arquivo: 'aula prática refrigerantes roteiro.pdf', tipo: 'roteiro de prática', nota: 'Xarope natural e água com gás (Sodastream).' },
  VODGIN: { arquivo: 'Aula Vodka e Gin.pdf', tipo: 'aula', nota: 'Álcool base, retificação em coluna, receita de gin.' },
  WHISKY: { arquivo: 'whisky 1.pdf', tipo: 'aula', nota: 'Maltagem, rampa, pot still, cortes 10/80/10.' },
  LEGIS: { arquivo: 'legislacaobebidasnova.pdf', tipo: 'consolidação normativa (MAPA, atualizada em 15/08/2019)', nota: 'Usada só como referência histórica; conferir vigência.' },
  // apoio (relatórios e listas de alunos) – não são fonte principal
  REL1: { arquivo: 'Prática 1 ENQ 472.pdf / Prática 1.docx', tipo: 'relatório (apoio)', nota: 'Série de °Brix 9,1→4,1; pH 2,7.' },
  REL2: { arquivo: 'Relatório 2 - Cachaça.pdf', tipo: 'relatório (apoio)', nota: 'ABValuer 0,065 × 100; AV 9,7/10,3/9,4 mL; 8,5 L a 6,5 °GL.' },
  REL4: { arquivo: 'Refrigerantes.docx', tipo: 'relatório (apoio)', nota: 'Receita de maracujá, °Brix 17.' },
  REL5: { arquivo: 'Whisky.pdf', tipo: 'relatório (apoio)', nota: 'Rampa 65/72/75 °C, 10 °Brix, pH 5,8, cortes.' },
  REL6: { arquivo: 'Vodka e Gin.pdf', tipo: 'relatório (apoio)', nota: 'Infusão 34 g zimbro/500 mL; leituras 78→68→58 °GL.' },
  LISTA1: { arquivo: 'Lista 1 ENQ 472.pdf / lista de exercícios cachaça.pdf', tipo: 'lista (apoio)', nota: 'Caso 10 ha × 70 t × 600 L.' },
  LISTA2: { arquivo: 'lista 2 cerveja.pdf', tipo: 'lista (apoio)', nota: 'Caso de superaquecimento na brassagem (75 °C, iodo positivo).' },
  LISTA3: { arquivo: 'vinho e hidromel lista.pdf', tipo: 'lista (apoio)', nota: 'Tabela simplificada de chaptalização (°Brix × 0,6) e limite de 3% v/v.' },
};

export function cite(id, pag) {
  const f = FONTES[id];
  if (!f) return id;
  return pag ? `${f.arquivo}, ${pag}` : f.arquivo;
}
