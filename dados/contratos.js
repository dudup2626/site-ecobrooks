/* Contratos públicos da EcoBrooks (CNPJ 71.777.700/0001-35).
   Fonte: Portal Nacional de Contratações Públicas (PNCP), consulta de 17/12/2026, e o Contrato nº 52/2026 da UTFPR.
   Para incluir um contrato: copie um bloco, ajuste os campos e envie ao GitHub. "pncp" é o caminho depois de https://pncp.gov.br/app */
window.CONTRATOS_ATUALIZADO = '17/12/2026';
window.LOCAIS = {
  'tres-lagoas':      { nome: 'Três Lagoas', uf: 'MS', lat: -20.7849, lng: -51.7007 },
  'agua-clara':       { nome: 'Água Clara', uf: 'MS', lat: -20.4452, lng: -52.8790 },
  'chapadao-do-sul':  { nome: 'Chapadão do Sul', uf: 'MS', lat: -18.7908, lng: -52.6263 },
  'bela-vista':       { nome: 'Bela Vista', uf: 'MS', lat: -22.1089, lng: -56.5214 },
  'ponta-pora':       { nome: 'Ponta Porã', uf: 'MS', lat: -22.5296, lng: -55.7203 },
  'senador-canedo':   { nome: 'Senador Canedo', uf: 'GO', lat: -16.7084, lng: -49.0914 },
  'bom-jesus':        { nome: 'Bom Jesus de Goiás', uf: 'GO', lat: -18.2173, lng: -49.7400 },
  'sao-simao':        { nome: 'São Simão', uf: 'GO', lat: -18.9960, lng: -50.5470 },
  'pereira-barreto':  { nome: 'Pereira Barreto', uf: 'SP', lat: -20.6383, lng: -51.1092 },
  'ilha-solteira':    { nome: 'Ilha Solteira', uf: 'SP', lat: -20.4327, lng: -51.3426 },
  'guararapes':       { nome: 'Guararapes', uf: 'SP', lat: -21.2544, lng: -50.6453 },
  'tjsp-2raj':        { nome: 'Comarcas da 2ª RAJ (TJSP)', uf: 'SP', lat: -21.2089, lng: -50.4328 },
  'utfpr-londrina':   { nome: 'Londrina (UTFPR)', uf: 'PR', lat: -23.3045, lng: -51.1696 },
  'utfpr-cornelio':   { nome: 'Cornélio Procópio (UTFPR)', uf: 'PR', lat: -23.1810, lng: -50.6470 },
  'utfpr-apucarana':  { nome: 'Apucarana (UTFPR)', uf: 'PR', lat: -23.5508, lng: -51.4608 }
};
// tipo: urbana | coleta | aterro | predial | apoio
window.CONTRATOS = [
  { n: '52/2026', orgao: 'Universidade Tecnológica Federal do Paraná (UTFPR)', local: ['utfpr-londrina', 'utfpr-cornelio', 'utfpr-apucarana'], tipo: 'predial', objeto: 'Limpeza, apoio administrativo e operacional com dedicação exclusiva de mão de obra, materiais e equipamentos nos campi Apucarana, Cornélio Procópio e Londrina', valor: 9148189.08, ini: '2027-02-14', fim: '2028-02-14', pncp: null, novo: true, assinado: '2026-12-14' },
  { n: '000404/2026', orgao: 'Município de Três Lagoas', local: ['tres-lagoas'], tipo: 'predial', objeto: 'Limpeza e conservação dos prédios públicos (registro de preços)', valor: 10174842.29, ini: '2026-09-30', fim: '2027-09-29', pncp: '/contratos/03184041000173/2026/224' },
  { n: '000403/2026', orgao: 'Fundo Municipal de Saúde de Três Lagoas', local: ['tres-lagoas'], tipo: 'predial', objeto: 'Limpeza e conservação das unidades de saúde (registro de preços)', valor: 3871682.26, ini: '2026-10-01', fim: '2027-09-30', pncp: '/contratos/13034603000156/2026/294' },
  { n: '000405/2026', orgao: 'Fundo Municipal de Assistência Social de Três Lagoas', local: ['tres-lagoas'], tipo: 'predial', objeto: 'Limpeza e conservação dos prédios da assistência social (registro de preços)', valor: 1675439.89, ini: '2026-09-30', fim: '2027-09-29', pncp: '/contratos/13790575000105/2026/20' },
  { n: '000122/2026', orgao: 'Município de Água Clara', local: ['agua-clara'], tipo: 'urbana', objeto: 'Limpeza urbana: varrição manual e mecanizada, pintura de guias, limpeza de bocas de lobo, roçada, poda e transporte de resíduos', valor: 2568999.84, ini: '2026-08-27', fim: '2027-08-26', pncp: '/contratos/03184066000177/2026/58' },
  { n: '000096/2026', orgao: 'Município de Água Clara', local: ['agua-clara'], tipo: 'coleta', objeto: 'Coleta de resíduos sólidos urbanos e educação ambiental', valor: 1169337.90, ini: '2026-07-06', fim: '2027-01-05', pncp: '/contratos/03184066000177/2026/50' },
  { n: '23.2026.17/2026', orgao: 'Município de Bom Jesus de Goiás', local: ['bom-jesus'], tipo: 'predial', objeto: 'Limpeza e conservação com dedicação exclusiva de mão de obra, uniformes e EPI nas secretarias municipais', valor: 2186402.64, ini: '2026-08-12', fim: '2027-08-12', pncp: '/contratos/01149624000138/2026/34' },
  { n: '71.2026.13/2026', orgao: 'Município de Bom Jesus de Goiás', local: ['bom-jesus'], tipo: 'predial', objeto: 'Limpeza e conservação com dedicação exclusiva de mão de obra nas secretarias municipais', valor: 1607649.00, ini: '2026-08-12', fim: '2027-08-12', pncp: '/contratos/01149624000138/2026/36' },
  { n: '2.2026.16/2026', orgao: 'Município de Bom Jesus de Goiás', local: ['bom-jesus'], tipo: 'predial', objeto: 'Limpeza e conservação com dedicação exclusiva de mão de obra nas secretarias municipais', valor: 835977.48, ini: '2026-08-12', fim: '2027-08-12', pncp: '/contratos/01149624000138/2026/33' },
  { n: '67.2026.10/2026', orgao: 'Município de Bom Jesus de Goiás', local: ['bom-jesus'], tipo: 'predial', objeto: 'Limpeza e conservação com dedicação exclusiva de mão de obra nas secretarias municipais', valor: 826994.40, ini: '2026-08-12', fim: '2027-08-12', pncp: '/contratos/01149624000138/2026/35' },
  { n: '090212002/2026', orgao: 'Fundo Municipal de Saúde de Senador Canedo', local: ['senador-canedo'], tipo: 'apoio', objeto: 'Mão de obra de apoio para as unidades municipais (adesão a ata de registro de preços)', valor: 6968706.24, ini: '2026-02-21', fim: '2027-02-20', pncp: '/contratos/09097711000109/2026/5' },
  { n: '000.410/2025', orgao: 'Tribunal de Justiça do Estado de São Paulo', local: ['tjsp-2raj'], tipo: 'predial', objeto: 'Limpeza, conservação predial e jardinagem nos prédios das comarcas', valor: 6383254.68, ini: '2026-01-05', fim: '2027-01-04', pncp: '/contratos/51174001000193/2025/478' },
  { n: '030119001/2026', orgao: 'Município de Senador Canedo', local: ['senador-canedo'], tipo: 'aterro', objeto: 'Operação e manutenção do aterro sanitário (emergencial)', valor: 3419411.27, ini: '2026-01-20', fim: '2026-07-19', pncp: '/contratos/25107525000151/2026/2' },
  { n: '0010/26/2026', orgao: 'Município de Guararapes', local: ['guararapes'], tipo: 'coleta', objeto: 'Coleta e transporte de resíduos até o aterro municipal, nas zonas urbana e rural', valor: 1382760.00, ini: '2026-03-21', fim: '2026-06-18', pncp: '/contratos/48468284000171/2026/34' },
  { n: '0207/25/2025', orgao: 'Município de Pereira Barreto', local: ['pereira-barreto'], tipo: 'urbana', objeto: 'Coleta de resíduos, operação do aterro, varrição e recolhimento de galhos', valor: 5537049.96, ini: '2025-10-04', fim: '2026-10-03', pncp: '/contratos/44446904000110/2025/116' },
  { n: '360/2025', orgao: 'Município de Chapadão do Sul', local: ['chapadao-do-sul'], tipo: 'urbana', objeto: 'Varrição de vias públicas e limpeza dos sanitários das praças', valor: null, ini: '2025-09-09', fim: '2026-09-09', pncp: '/contratos/24651200000172/2025/178' },
  { n: '0293/25/2025', orgao: 'Município de Bela Vista', local: ['bela-vista'], tipo: 'apoio', objeto: 'Auxiliares de serviços gerais para as secretarias municipais', valor: 5953212.00, ini: '2025-08-18', fim: '2026-08-18', pncp: '/contratos/03217916000196/2025/74' },
  { n: '000314/2025', orgao: 'Município de Chapadão do Sul', local: ['chapadao-do-sul'], tipo: 'urbana', objeto: 'Varrição de vias públicas e limpeza dos sanitários das praças', valor: 517803.16, ini: '2025-08-15', fim: '2025-10-14', pncp: '/contratos/24651200000172/2025/153' },
  { n: '030714001/2025', orgao: 'Município de Senador Canedo', local: ['senador-canedo'], tipo: 'predial', objeto: 'Limpeza, higienização e apoio administrativo (registro de preços)', valor: 11320464.00, ini: '2025-07-16', fim: '2026-07-15', pncp: '/contratos/25107525000151/2025/101' },
  { n: '18/2025', orgao: 'Município de São Simão', local: ['sao-simao'], tipo: 'urbana', objeto: 'Limpeza urbana com dedicação exclusiva de mão de obra', valor: 6483825.12, ini: '2025-05-22', fim: '2026-05-22', pncp: '/contratos/02056778000148/2025/56' },
  { n: '0042/25/2025', orgao: 'Município de Ilha Solteira', local: ['ilha-solteira'], tipo: 'predial', objeto: 'Limpeza predial, de mobiliário e de equipamentos das escolas', valor: 2403653.52, ini: '2025-04-09', fim: '2026-04-09', pncp: '/contratos/59754648000104/2025/21' },
  { n: '0041/25/2025', orgao: 'Município de Ilha Solteira', local: ['ilha-solteira'], tipo: 'coleta', objeto: 'Locação emergencial de caminhões coletores de lixo', valor: 867360.00, ini: '2025-04-09', fim: '2025-10-09', pncp: '/contratos/59754648000104/2025/19' },
  { n: '0058/25/2025', orgao: 'Município de Pereira Barreto', local: ['pereira-barreto'], tipo: 'urbana', objeto: 'Coleta de resíduos, operação do aterro e varrição (emergencial)', valor: 3077399.94, ini: '2025-04-01', fim: '2025-10-31', pncp: '/contratos/44446904000110/2025/156' },
  { n: '000009/2025', orgao: 'Município de Chapadão do Sul', local: ['chapadao-do-sul'], tipo: 'urbana', objeto: 'Varrição de vias públicas e limpeza dos sanitários das praças', valor: 1553409.48, ini: '2025-02-17', fim: '2025-08-16', pncp: '/contratos/24651200000172/2025/4' },
  { n: '030114001/2025', orgao: 'Município de Senador Canedo', local: ['senador-canedo'], tipo: 'urbana', objeto: 'Apoio à manutenção urbana com mão de obra e equipamentos (registro de preços)', valor: 12023373.96, ini: '2025-01-24', fim: '2026-01-23', pncp: '/contratos/25107525000151/2025/3' },
  { n: '309/2024', orgao: 'Município de Ponta Porã', local: ['ponta-pora'], tipo: 'urbana', objeto: 'Serviços de limpeza urbana', valor: 3203898.84, ini: '2024-12-19', fim: '2025-12-18', pncp: '/contratos/03434792000109/2024/152' },
  { n: '54/2024', orgao: 'Município de Bela Vista', local: ['bela-vista'], tipo: 'urbana', objeto: 'Limpeza urbana e manejo de resíduos sólidos', valor: 4020000.00, ini: '2024-07-31', fim: '2025-07-31', pncp: '/contratos/03217916000196/2024/18' }
];
