// =============================================================================
// game/camera/bestiary.js — Textos do diário de entidades/observações (dados).
// Cada assunto filmável tem: nome, tipo (entity | situation | faction), valor
// base em créditos e 3 estágios de anotação liberados ao documentar mais
// vezes (1ª, 3ª e 6ª gravação/foto boa).
// =============================================================================

export const STAGE_AT = [1, 3, 6];

export const ENTRIES = {
  // ---- entidades -------------------------------------------------------------
  'Capitão Clark': { kind: 'entity', base: 30, stages: ['Pirata perdido no Nível 0. Manca numa perna de pau (é lento: dá pra fugir andando) e assobia uma cantiga quando patrulha.', 'Enxerga e ouve bem. A cantiga denuncia onde ele está; quando o assobio para, ele te viu.', 'Não confere esconderijos se não te viu entrar. Desligar a câmera tira a luz do REC que te denuncia.'] },
  'O Observado': { kind: 'entity', base: 45, stages: ['Figura pálida dos Escritórios e dos Arquivos.', 'Só se move quando ninguém está olhando para ele. No escuro, ele anda.', 'Recue encarando. Lanterna acesa sobre ele = estátua.'] },
  Mariposa: { kind: 'entity', base: 40, stages: ['Vulto de olhos enormes no Depósito e na Subestação.', 'Só enxerga no claro: luminárias e a sua lanterna.', 'Lanterna e câmera desligadas, pelas sombras: ela passa direto.'] },
  'O Ouvinte': { kind: 'entity', base: 50, stages: ['Criatura cega de cabeça achatada. Túneis, Hotel e Arquivos.', 'Caça só pelo som. Correr é morte; agachado você quase não existe.', 'Barulho longe (construir, coletar, tiros) o atrai para outro lado.'] },
  'Isso não é a lua': { kind: 'entity', base: 60, stages: ['A "lua" sobre o Subúrbio. Não é a lua.', 'Enxerga longe nas ruas abertas.', 'Ande junto às casas e não pare sob o céu.'] },
  'Os Convidados': { kind: 'entity', base: 55, stages: ['Sorrisos amarelos do Level Fun. Dormem até alguém mexer nas coisas.', 'Pegar itens pode acordá-los. =)', 'Se acordarem, não corra em linha reta: eles são rápidos no aberto.'] },
  'O Perseguidor': { kind: 'entity', base: 70, stages: ['Algo corre atrás de você no corredor vermelho do Nível !.', 'Nunca desiste. Só a porta EXIT salva.', 'A adrenalina faz o fôlego durar mais aqui. Não olhe para trás.'] },
  Jerry: { kind: 'entity', base: 65, stages: ['Entidade 7: parece uma pequena arara-azul, mas fala, pensa como gente e atravessa níveis.', 'Quem TOCA em Jerry sem domá-lo antes sofre lavagem cerebral irreversível e vira Seguidor.', 'Ofereça sementes de girassol (ou Água de Amêndoas) ANTES de qualquer contato: domado, ele vira seu amigo. Sem isso, afaste-se em silêncio e não fale mal dele.'] },
  'A Sombra': { kind: 'entity', base: 25, stages: ['Silhueta negra de olhos vermelhos.', 'Patrulha, investiga barulhos e persegue quem vê.', 'Painéis ocos e armários te escondem — se não te viram entrar.'] },
  // ---- situações ---------------------------------------------------------------
  chase: { kind: 'situation', name: 'Perseguição', base: 25, stages: ['Uma entidade em caça, filmada de perto.', 'Entidades perdem o rastro quando você some da vista e fica quieto.', 'Gravações de perseguição são as que a B.N.T.G. mais revende.'] },
  blackout: { kind: 'situation', name: 'Apagão', base: 12, stages: ['A energia de um andar inteiro cai por alguns segundos.', 'Apagões são comuns na Subestação.', 'No escuro a Mariposa fica cega — e o Observado anda.'] },
  flicker: { kind: 'situation', name: 'Lâmpadas piscando', base: 6, stages: ['Lâmpadas fluorescentes piscando sem motivo.', 'Luzes "sensíveis" ficam vermelhas quando algo se aproxima.', 'Uma lâmpada que apaga sozinha às vezes volta. Às vezes.'] },
  anomaly: { kind: 'situation', name: 'Anomalia (noclip)', base: 18, stages: ['Parede ou porta que não devia estar ali; a imagem treme perto dela.', 'Encostar por alguns segundos atravessa para outro nível.', 'O detector de instabilidade apita perto delas.'] },
  phantom: { kind: 'situation', name: 'Alucinação', base: 35, stages: ['Silhueta parada no fim do corredor que some quando encarada.', 'Aparece quando a sanidade está baixa.', 'Água de Amêndoas faz elas sumirem por um tempo.'] },
  fight: { kind: 'situation', name: 'Briga entre grupos', base: 28, stages: ['Dois grupos rivais se atacando.', 'Brigas fazem barulho e atraem entidades.', 'Quem perde uma briga perde força no andar — e às vezes o andar inteiro.'] },
  shootout: { kind: 'situation', name: 'Tiroteio contra entidade', base: 30, stages: ['Membros armados atirando numa entidade.', 'Tiros dispersam entidades por um tempo.', 'A M.E.G. paga caro por provas de que dá para revidar.'] },
  death: { kind: 'situation', name: 'Morte', base: 40, stages: ['Alguém morreu diante da câmera.', 'Os mortos deixam coisas para trás.', 'O grupo de quem morreu perde força no andar.'] },
  ritual: { kind: 'situation', name: 'Ritual do Culto', base: 32, stages: ['Cultistas em círculo em volta de uma luz.', 'O Culto não gosta de ser filmado.', 'Vender esse vídeo a inimigos do Culto rende mais — e irrita o Culto.'] },
  conversion: { kind: 'situation', name: 'Conversão por Jerry', base: 45, stages: ['Alguém tocou em Jerry e virou Seguidor diante da câmera.', 'O convertido repete "Todos saúdam Jerry" e troca de grupo na hora.', 'A M.E.G. pagaria caro por isso — e os Seguidores odeiam que se filme.'] },
  community: { kind: 'situation', name: 'Comunidade', base: 10, stages: ['Um acampamento habitado.', 'Cada andar pode ser dominado por um grupo.', 'Ajude um grupo e ele ganha força no andar.'] },
  // ---- grupos ---------------------------------------------------------------------
  'faction:meg': { kind: 'faction', name: 'Membros da M.E.G.', base: 6, stages: ['Exploradores organizados, armados.', 'Postos seguros e missões de resgate.', 'Odeiam os Saqueadores do Cano.'] },
  'faction:bntg': { kind: 'faction', name: 'Comerciantes B.N.T.G.', base: 6, stages: ['Comerciantes do Nexus.', 'Compram gravações raras.', 'Pagam melhor por situações do que por entidades.'] },
  'faction:errantes': { kind: 'faction', name: 'Os Errantes', base: 7, stages: ['Nômades que nunca param.', 'Trocam rações e madeira.', 'Neutros com quase todos.'] },
  'faction:culto': { kind: 'faction', name: 'Culto da Lâmpada', base: 9, stages: ['Seita que venera o zumbido das luzes.', 'Não fogem das entidades.', 'Hostis com quem filma seus rituais.'] },
  'faction:saqueadores': { kind: 'faction', name: 'Saqueadores do Cano', base: 9, stages: ['Gangue armada dos túneis.', 'Atacam quem eles não respeitam.', 'Ajudar seus inimigos enfraquece o domínio deles.'] },
  'faction:jerry': { kind: 'faction', name: 'Seguidores de Jerry', base: 11, stages: ['Exploradores que veneram uma arara-azul. Repetem "Todos saúdam Jerry".', 'Espalham panfletos falsos e capturam gente para levar até Jerry.', 'Quem é amigo de Jerry (domou a arara) é tratado como irmão.'] },
  'faction:independentes': { kind: 'faction', name: 'Sem grupo', base: 3, stages: ['Gente sem bandeira.', 'Neutros para todos.', 'Bons para trocar dicas.'] },
};

/** Nome das entidades "genéricas" (sem nome próprio) por bioma. */
export const DEFAULT_ENTITY = { fun: 'Os Convidados', emergency: 'O Perseguidor' };

export function entityKey(e, levelId) {
  const n = e.o?.name;
  if (n && n !== 'Entidade') return ENTRIES[n] ? n : 'A Sombra';
  return DEFAULT_ENTITY[levelId] || 'A Sombra';
}

export function entryName(key) {
  return ENTRIES[key]?.name || key;
}
