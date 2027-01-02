export const SANDBOX_OPTIONS=Object.freeze([
 ['unlimited','Caixa ilimitado','Repõe somente o dinheiro necessário; mantém os custos registrados.'],
 ['allTech','Todas as pesquisas','Conclui todas as tecnologias agora. Desmarcar não remove conhecimentos adquiridos.'],
 ['allEquipment','Catálogo completo de equipamentos','Peças, kits, nuvem e módulos desde o primeiro dia, independentemente de datas, pesquisas e restrições comerciais simuladas.'],
 ['allModels','Todos os modelos do mercado','Oferece inclusive futuras gerações e descontinuados, respeitando licença e possibilidade de hospedagem.'],
 ['unlimitedStock','Estoque de fornecedor ampliado','Não há escassez de peças ou GPUs de nuvem; preços e limite de quantidade por operação permanecem.'],
 ['assembleWithoutParts','Montagem sem peças no estoque','Usa as peças existentes e compra automaticamente as faltantes pelo preço de referência, se houver oferta e caixa. Compatibilidade física obrigatória.'],
 ['instantDelivery','Entrega instantânea','Encomendas chegam imediatamente à caixa da instalação escolhida, para retirada manual, sem espera ou animação.'],
 ['instantConstruction','Obras instantâneas','Instalações, ampliações, energização e obras de abastecimento ficam prontas sem avançar o relógio.']
]);
export const sandboxFlag=(S,id)=>S.mode==='sandbox'&&S.sandbox?.[id]===true;
export const normalizeSandbox=o=>Object.fromEntries(SANDBOX_OPTIONS.map(([k])=>[k,o?.[k]===true]));
export const SANDBOX_ORDER_LIMIT=10000;
