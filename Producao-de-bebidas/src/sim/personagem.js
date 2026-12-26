// Aparência do personagem: opções, padrões e validação. Sem 3D, para a abertura do jogo não baixar o modelo.
// O corpo que usa estes índices está em src/estacoes/explorador_quimicraft.js.
const ESCALAS_ALTURA=[1,.91,1.09,.96,1.04];
export function escalaAlturaPersonagem(config) {return ESCALAS_ALTURA[Number(config?.altura)]??1;}

export const EPIS = { jaleco: 'Jaleco', luvas: 'Luvas nitrílicas', oculos: 'Óculos de proteção', viseira: 'Viseira', pff: 'Máscara PFF', mascara: 'Máscara simples', touca: 'Touca' };
export const OPCOES_PERSONAGEM = {
  pele: ['#f1c7a6','#d99a73','#b87550','#986044','#754532','#4e3026','#ffe0c9','#e8b599','#cb9272','#a8795b','#663f33','#382420', '#d3a083', '#672f25'],
  cabelo: ['#17181b','#382921','#6d432d','#a86b3d','#d0aa70','#6a2f38','#31596c','#dad9d0',
    '#bf582f','#e3c98b','#908b8e','#58377d','#42a593','#ae4d79','#5273c2','#aebe56', '#e8e3d1', '#623c47'],
  uniforme: ['#e7ece8','#2f7c72','#446b94','#7a526f','#9b6548','#4c5c45','#d1b052','#3b3e49',
    '#a7464a','#d78363','#24365b','#0583a0','#a48bc4','#67915b','#2b292b','#e4b3ae', '#708d81', '#b86f51'],
  calca: ['#273e49','#20242d','#4e443a','#344d41','#4a3a56','#5c6670','#85a1b5','#a78667','#807e58','#572f40','#e0cbb2','#185e5c', '#374a6a', '#7c6957'],
  cabeloEstilo: ['Curto','Longo','Coque','Moicano','Crespo','Tranças','Rente','Chanel','Rabo de cavalo','Repartido','Afro','Locs','Raspado',
    'Franja lateral','Laterais baixas','Cacheado curto','Dois coques','Tranças laterais','Ondulado nos ombros', 'Coque baixo', 'Cacheado alto'],
  silhueta: ['Reta','Acinturada','Ombros largos','Esbelta','Atlética','Quadris largos','Robusta', 'Longilínea', 'Corpulenta'],
  roupa: ['Uniforme','Colete de campo','Avental','Lenço','Manto','Jaqueta de trilha','Terno e gravata','Moletom com capuz','Suspensórios',
    'Camisa polo','Capa de chuva','Colete de festa','Jardineira','Jaqueta jeans','Camisa xadrez','Blazer aberto','Suéter de gola alta', 'Macacão de oficina', 'Cardigã de bolsos'],
  barba: ['Sem barba','Bigode','Por fazer','Cavanhaque','Cheia','Trançada','Curta desenhada','Balbo','Bigode curvado','Costeletas', 'Barba curta arredondada', 'Bigode com barba rala'],
  calcado: ['Botinas','Tênis','Botas de trilha','Sapatos formais','Sandálias','Galochas','Sapatos de camurça', 'Bota alta com fivela', 'Mocassim com detalhe'],
  iris: ['#49342e','#785232','#ad752f','#53663a','#678a52','#4589ad','#697982','#724d92','#3caca8','#25232a', '#9c754d', '#55767e'],
  detalheRoupa: ['#2f7c72','#e3bf89','#b85744','#2b425e','#b5c062','#7862a0','#ece2c9','#c24b76','#225c51','#e6aa37','#92b6ce','#262630', '#8b6c50', '#527695'],
  corCalcado: ['#20282b','#5f3e31','#787a5c','#dee2e0','#7c3a40','#406977','#ad906f','#3d694d','#92758c', '#98907a', '#2f4462'],
  rosto: ['Clássico','Arredondado','Alongado','Maxilar marcado','Coração','Retangular','Triangular','Oval curto', 'Redondo e queixo suave', 'Estreito e queixo alto'],
  olhos: ['Neutros','Abertos','Estreitos','Amendoados','Cantos caídos','Alongados','Cantos levantados','Redondos', 'Amêndoas estreitas', 'Abertos e afastados'],
  sobrancelha: ['Naturais','Arqueadas','Grossas','Retas','Finas','Arco alto','Curtas e densas','Inclinadas', 'Curtas e finas', 'Arco marcado'],
  nariz: ['Reto','Largo','Arrebitado','Comprido','Base larga','Ponte alta','Convexo','Pequeno', 'Ponte alta e projetada', 'Base arredondada'],
  boca: ['Neutra','Sorriso','Séria','Lábios cheios','Sorriso aberto','Sorriso de canto','Arco do cupido','Repouso discreto', 'Sorriso discreto', 'Lábios abertos'],
  labios: ['Naturais','Finos','Volumosos','Largos','Curtos','Cheios no contorno', 'Curtos e carnudos', 'Largos e finos'],
  marcas: ['Sem marcas','Sardas','Pinta','Cicatriz','Rubor','Sardas nas bochechas','Cicatriz na sobrancelha','Covinhas', 'Pintas no queixo', 'Cicatrizes no nariz'],
  acessorio: ['Sem acessório','Óculos redondos','Óculos retangulares','Brincos de argola','Óculos escuros','Óculos aviador','Argola no nariz','Piercing no lábio', 'Óculos meia-armação', 'Monóculo'],
  brincos: ['Sem brincos','Pontos de luz','Argolas finas','Pingentes', 'Ear cuff', 'Pingentes geométricos'],
  chapeu: ['Sem chapéu','Boné','Boina','Chapéu de palha','Gorro','Viseira esportiva', 'Chapéu de feltro', 'Touca de malha'],
  mochila: ['Sem mochila','Mochila de trilha','Mochila leve', 'Mochila de campo', 'Bolsa a tiracolo'],
  altura:['Média','Baixa','Alta','Média-baixa','Média-alta'],
  idade:['Adulto','Jovem adulto','Idoso','Maduro'],
};

export function normalizarPersonagem(config = {}) {
  const padroes = { pele: 2, cabelo: 1 };
  const opcoes = Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([id, lista]) => [id, lista[Number(config?.[id])] ? Number(config[id]) : padroes[id] ?? 0]));
  return { ...opcoes, nome: typeof config?.nome === 'string' ? config.nome.trim().slice(0,32) : 'Explorador',
    epis: Object.fromEntries(Object.keys(EPIS).map(id => [id, !!config?.epis?.[id]])) };
}
