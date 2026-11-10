/**
 * TerraSense - Banco de Dados de Culturas, Bioinsumos e Motor de Diagnóstico
 * FLL - SESI Under Construction Hortolândia
 */

// 1. BANCO DE DADOS DE CULTURAS (Parâmetros Agroecológicos)
const CROPS_DATABASE = {
  hortalicas: {
    name: "Hortaliças & Folhosas (Alface, Rúcula, Couve)",
    idealHumidity: { min: 60, max: 80, unit: "%" },
    idealTemp: { min: 18, max: 25, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    description: "Culturas de raízes superficiais, altamente sensíveis a estresse hídrico e acidez excessiva.",
    criticalFactors: ["Umidade constante sem encharcamento", "pH próximo ao neutro", "Solo rico em matéria orgânica"]
  },
  tomateiro: {
    name: "Tomateiro (Mesa e Rasteiro)",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 20, max: 27, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    description: "Exige bom equilíbrio térmico e disponibilidade de Cálcio solúvel para evitar a podridão estilar (fundo preto).",
    criticalFactors: ["Cálcio prontamente assimilável", "Evitar encharcamento foliar", "Potássio na frutificação"]
  },
  milho: {
    name: "Milho Verde & Grãos",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 22, max: 30, unit: "°C" },
    idealPh: { min: 5.5, max: 6.8 },
    description: "Cultura rústica e vigorosa, demanda boa aeração do solo e fixação biológica de nitrogênio.",
    criticalFactors: ["Aporte de biomassa", "Fósforo disponível no enraizamento", "Proteção térmica do solo"]
  },
  feijao: {
    name: "Feijão Comum / Carioca",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 18, max: 28, unit: "°C" },
    idealPh: { min: 6.0, max: 6.5 },
    description: "Leguminosa capaz de fixar nitrogênio atmosférico em simbiose com bactérias Rhizobium.",
    criticalFactors: ["Inoculação de microbiota benéfica", "Sensível ao encharcamento radicular", "pH balanceado"]
  },
  mandioca: {
    name: "Mandioca & Raízes",
    idealHumidity: { min: 40, max: 65, unit: "%" },
    idealTemp: { min: 20, max: 30, unit: "°C" },
    idealPh: { min: 5.2, max: 6.8 },
    description: "Alta tolerância à acidez e períodos secos, mas responde expressivamente a solos descompactados e descarbonizados.",
    criticalFactors: ["Solo solto e aerado", "Drenagem eficiente", "Descompactação biológica"]
  },
  cafe: {
    name: "Café Arábica / Agroflorestal",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 19, max: 25, unit: "°C" },
    idealPh: { min: 5.5, max: 6.5 },
    description: "Perene que se beneficia enormemente de serrapilheira florestal e consórcio agroecológico.",
    criticalFactors: ["Cobertura orgânica permanente", "Microbiota micorrízica", "Evitar calor extremo no colo"]
  },
  frutiferas: {
    name: "Frutíferas (Citros, Banana, Goiaba)",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 20, max: 28, unit: "°C" },
    idealPh: { min: 5.8, max: 6.8 },
    description: "Demandam nutrição profunda de micronutrientes e biologia ativa no horizonte A do solo.",
    criticalFactors: ["Círculo de adubação na projeção da copa", "Mulching de poda triturada", "Biofertilizantes aeróbios"]
  },
  morango: {
    name: "Morango Agroecológico",
    idealHumidity: { min: 65, max: 80, unit: "%" },
    idealTemp: { min: 16, max: 24, unit: "°C" },
    idealPh: { min: 5.5, max: 6.5 },
    description: "Sensível à salinidade e choque térmico nas raízes; exige cobertura de solo com palhada limpa.",
    criticalFactors: ["Irrigação por gotejo na base", "Alta microbiota protetora", "Sem contato direto do fruto com terra úmida"]
  }
};

// 2. CATÁLOGO COMPLETO DE BIOINSUMOS & BIOFERTILIZANTES (Economia Circular)
const BIOINSUMOS_RECIPES = [
  {
    id: "calda-cinzas",
    title: "Calda de Cinzas & Sabão Neutro",
    category: "ph",
    categoryLabel: "Correção de pH / Acidez",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    summary: "Neutraliza a acidez do solo e fornece Potássio (K), Cálcio (Ca) e Magnésio (Mg) usando cinzas de fogão a lenha.",
    conditionTrigger: (h, t, ph) => ph < 5.8,
    costEstimated: "R$ 3,50 / 20 Litros",
    savingsVsSynthetic: "88% de economia vs calcário comercial e cloreto de potássio",
    prepTime: "25 minutos",
    fermentationTime: "Uso após 24 horas de repouso",
    shelfLife: "Até 30 dias em local sombreado",
    targetIssues: ["Solo Ácido (pH < 5.8)", "Deficiência de Potássio", "Presença de cochonilhas e pulgões"],
    ingredients: [
      "1 kg de cinzas de madeira limpa (fogão a lenha ou fornalha, sem restos de plástico ou gordura)",
      "5 litros de água limpa (de preferência sem cloro de torneira)",
      "100 g de sabão de coco ou sabão neutro artesanal ralado"
    ],
    instructions: [
      "Peneire a cinza para remover pedaços de carvão graúdos.",
      "Misture a cinza na água em um balde plástico e leve ao fogo para ferver por 20 minutos mexendo com bastão de madeira.",
      "Desligue o fogo e acrescente o sabão de coco ralado até dissolver completamente.",
      "Deixe a calda esfriar e descansar por 24 horas para decantar o excesso mineral.",
      "Coe em pano fino ou peneira bem densa antes de encher o pulverizador ou regador."
    ],
    application: "Diluição para o solo: 1 litro de calda para 10 litros de água, regando a projeção das raízes uma vez por semana até estabilizar o pH entre 6.0 e 6.5."
  },
  {
    id: "supermagro-adaptado",
    title: "Biofertilizante Supermagro Enriquecido",
    category: "nutrientes",
    categoryLabel: "Fixação de Nutrientes",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    summary: "Biofertilizante líquido fermentado anaeróbio rico em macronutrientes, micronutrientes e hormônios naturais de crescimento vegetal.",
    conditionTrigger: (h, t, ph) => (ph >= 5.8 && ph <= 7.0 && h >= 40 && h <= 75),
    costEstimated: "R$ 12,00 / 50 Litros",
    savingsVsSynthetic: "92% de economia vs NPK 10-10-10 e fertilizantes foliares importados",
    prepTime: "40 minutos",
    fermentationTime: "25 a 35 dias (com válvula seladora de água)",
    shelfLife: "Até 6 meses em bombona vedada",
    targetIssues: ["Nutrição completa do solo", "Fortalecimento imunológico da planta", "Estímulo foliar vigoroso"],
    ingredients: [
      "15 kg de esterco bovino fresco (recém-recolhido do pasto)",
      "35 litros de água sem cloro (ou água de chuva coletada)",
      "1 kg de cinzas de madeira peneiradas",
      "1 litro de leite de vaca cru ou soro de leite",
      "1 litro de melaço de cana ou caldo de cana fresco (ou 500g de rapadura derretida)"
    ],
    instructions: [
      "Em um tambor plástico com tampa de rosca ou lacre, misture o esterco fresco com a água até homogeneizar.",
      "Adicione a cinza de fogão, o leite (fonte de lactobacilos benéficos) e o melaço (alimento energético para as bactérias).",
      "Instale uma mangueira flexível na tampa ligada a uma garrafa PET com água (selo hídrico que permite sair o gás metano sem deixar entrar oxigênio).",
      "Deixe fermentar na sombra por 30 dias até cessar a produção de bolhas e o odor ficar agradável de fermentação vínica.",
      "Filtre o líquido concentrado através de um tecido de algodão."
    ],
    application: "Diluição foliar: 2% a 5% (200ml a 500ml para cada 10L de água). Aplicação no solo: 10% na base dos canteiros a cada 15 dias."
  },
  {
    id: "bokashi-residuos",
    title: "Bokashi de Resíduos Rurais da Propriedade",
    category: "microbiota",
    categoryLabel: "Regeneração de Microbiota",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-300",
    summary: "Adubo fermentado japonês adaptado com farelos e resíduos da chácara, devolvendo bilhões de bactérias e fungos benéficos ao solo.",
    conditionTrigger: (h, t, ph) => ph < 6.0 || t > 28,
    costEstimated: "R$ 15,00 / 30 kg",
    savingsVsSynthetic: "85% comparado a adubos orgânicos granulados industriais",
    prepTime: "1 hora",
    fermentationTime: "15 a 21 dias (fermentação aeróbia ou anaeróbia)",
    shelfLife: "Até 3 meses seco e embalado",
    targetIssues: ["Solo compactado", "Microbiota esgotada por agrotóxicos", "Recuperação de canteiros exaustos"],
    ingredients: [
      "10 kg de palhada picada ou casca de arroz / serragem fina limpa",
      "10 kg de farelo de trigo, farelo de arroz ou quirera de milho",
      "10 kg de esterco de galinha seco ou esterco bovino bem curtido",
      "500g de farinha de ossos ou cinzas de lenha",
      "1 copo de microrganismos eficientes (EM) diluído em 3 litros de água com 200g de açúcar mascavo"
    ],
    instructions: [
      "Misture todos os ingredientes secos em lona limpa, formando um monte homogêneo.",
      "Regue aos poucos com a solução de EM + melaço, revolvendo constantemente até atingir a 'umidade do punho' (ao apertar na mão, vira um torrão sem escorrer água).",
      "Bokashi Anaeróbio: comprima fortemente dentro de saco plástico grosso preto ou balde hermético, retire todo o ar e vede por 21 dias.",
      "Ao abrir, deve apresentar aroma fermentado agridoce e micélio branco abundante.",
      "Espalhe para secar à sombra antes de armazenar em sacos de ráfia."
    ],
    application: "Espalhe 100g a 200g por metro quadrado de canteiro 7 dias antes do plantio, incorporando levemente aos primeiros 5 cm de solo."
  },
  {
    id: "em-nativos",
    title: "Captura de Microrganismos Eficientes (EM Nativo)",
    category: "microbiota",
    categoryLabel: "Regeneração de Microbiota",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-300",
    summary: "Captura da biologia nativa de matas preservadas locais para recolonizar solos degradados com fungos e bactérias da região de Hortolândia.",
    conditionTrigger: (h, t, ph) => true,
    costEstimated: "R$ 5,00 por lote",
    savingsVsSynthetic: "Economia de mais de R$ 90 comparado a inóculos biológicos comerciais",
    prepTime: "30 minutos de montagem + 7 dias de captura",
    fermentationTime: "14 dias na fase líquida",
    shelfLife: "Até 1 ano na forma ativada",
    targetIssues: ["Falta de vida biológica no solo", "Doenças radiculares oportunistas", "Lenta decomposição de matéria orgânica"],
    ingredients: [
      "2 xícaras de arroz cozido sem sal e sem óleo",
      "1 pedaço de bambu cortado ao meio longitudinalmente (ou pote plástico com tela)",
      "1 pedaço de tela mosquiteiro e elásticos",
      "Fase 2: 1 litro de melaço ou garapa de cana e 10 litros de água sem cloro"
    ],
    instructions: [
      "Coloque o arroz cozido no bambu, cubra com a tela mosquiteiro e prenda com elástico.",
      "Vá até uma mata nativa preservada, afaste a serrapilheira e enterre o bambu levemente, cobrindo com as folhas secas.",
      "Após 7 a 10 dias, recolha o bambu. O arroz estará recoberto por fungos coloridos (rosa, amarelo, azul, branco). Descarte se houver mofo preto.",
      "Coloque as partes colonizadas em um galão com 10L de água sem cloro e 1L de melaço.",
      "Deixe fermentar por 14 dias em garrafa fechada (abrindo periodicamente para liberar o gás). Quando parar de chiar, está pronto."
    ],
    application: "Dilua 100 ml de EM ativado em 10 litros de água e aplique na irrigação do solo uma vez por semana."
  },
  {
    id: "mulching-babosa",
    title: "Cobertura Morta Protetora & Hidrogel de Babosa",
    category: "umidade",
    categoryLabel: "Retenção de Umidade",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    summary: "Combinação de barreira física de palhada e bioextrato mucilaginoso para reter água e proteger o solo de temperaturas extremas.",
    conditionTrigger: (h, t, ph) => h < 45 || t > 28,
    costEstimated: "R$ 2,00 (Resíduos de poda da própria horta)",
    savingsVsSynthetic: "Redução de até 60% no consumo de água de irrigação",
    prepTime: "20 minutos",
    fermentationTime: "Uso imediato",
    shelfLife: "A palhada dura até 4 meses no canteiro; extrato usar em 48h",
    targetIssues: ["Umidade do solo baixa (< 45%)", "Temperatura do solo alta (> 28°C)", "Evaporação acelerada e crosta dura"],
    ingredients: [
      "Palhada seca de milho, capim seco, folhas caídas de poda ou serragem média",
      "4 a 6 folhas grandes de babosa (Aloe vera)",
      "10 litros de água limpa"
    ],
    instructions: [
      "Pique as folhas de babosa com faca e bata rapidamente ou macere em balde com 2 litros de água para soltar o gel rico em polissacarídeos.",
      "Misture ao restante da água para criar uma calda bio-retentora.",
      "No canteiro, regue o solo levemente com essa solução hidro-protetora.",
      "Imediatamente após, cubra todo o solo ao redor das plantas com uma camada generosa de palhada de 7 a 10 cm de espessura.",
      "Certifique-se de não encostar a palha molhada diretamente no caule tenro das mudas para evitar umidade fúngica no colo."
    ],
    application: "Aplique a cobertura permanente em todos os canteiros. Renove a palha a cada ciclo de colheita."
  },
  {
    id: "calcio-casca-ovo",
    title: "Biofertilizante de Casca de Ovo e Vinagre",
    category: "ph",
    categoryLabel: "Correção de pH / Acidez",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    summary: "Acetato de Cálcio e Fósforo solúveis imediatos para correção de solos ácidos e prevenção de fundo preto no tomate e pimentão.",
    conditionTrigger: (h, t, ph) => ph < 6.0,
    costEstimated: "R$ 4,00 por lote",
    savingsVsSynthetic: "Substitui nitrato de cálcio sintético com 90% menos custo",
    prepTime: "20 minutos",
    fermentationTime: "7 dias de reação química natural",
    shelfLife: "Até 6 meses em frasco escuro",
    targetIssues: ["Acidez do solo", "Deficiência de Cálcio", "Necrose apical em tomates e pimentões"],
    ingredients: [
      "500g de cascas de ovo galinha limpas e secas ao sol",
      "1 litro de vinagre de maçã ou vinagre de álcool branco",
      "Frasco de vidro ou plástico de boca larga"
    ],
    instructions: [
      "Triture as cascas de ovo no liquidificador ou pilão até virar uma farinha fina.",
      "Aqueça levemente a farinha de casca em frigideira sem óleo por 5 minutos para eliminar resíduos orgânicos e abrir os microporos minerais.",
      "Coloque o pó no pote de vidro e adicione o vinagre aos poucos (vai espumar fortemente liberando gás carbônico).",
      "Cubra com guardanapo de papel e deixe reagir por 7 a 10 dias em local ventilado.",
      "Quando parar de borbulhar, coe o líquido e descarte o sedimento insolúvel."
    ],
    application: "Diluição: 2 colheres de sopa (30ml) para cada 10 litros de água. Regar na base das plantas a cada 10 dias."
  },
  {
    id: "calda-bordalesa",
    title: "Calda Bordalesa Agroecológica",
    category: "controle",
    categoryLabel: "Controle Biológico & Defesa",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    summary: "Protetor biológico e fungicida preventivo tradicional permitido na agricultura orgânica contra requeima, míldio e antracnose.",
    conditionTrigger: (h, t, ph) => h > 75,
    costEstimated: "R$ 8,00 / 10 Litros",
    savingsVsSynthetic: "Evita fungicidas sistêmicos caros e tóxicos à família rural",
    prepTime: "30 minutos",
    fermentationTime: "Uso no mesmo dia do preparo",
    shelfLife: "Aplicar em até 24 horas após mistura",
    targetIssues: ["Umidade excessiva (> 75%)", "Ataque fúngico nas folhas e raízes", "Podridão em períodos chuvosos"],
    ingredients: [
      "100 g de sulfato de cobre",
      "100 g de cal virgem ou cal hidratada de boa qualidade",
      "10 litros de água sem cloro",
      "Dois baldes de plástico (nunca use metal)"
    ],
    instructions: [
      "No balde 1, dissolva o sulfato de cobre em 5 litros de água morna dentro de um saquinho de pano suspenso.",
      "No balde 2, dissolva a cal em 5 litros de água fria, formando o 'leite de cal'.",
      "Despeje a solução de sulfato de cobre lentamente sobre o leite de cal, mexendo sempre vigorosamente (nunca o contrário!).",
      "Faça o teste da faca de aço: mergulhe uma lâmina limpa por 2 minutos; se oxidar/enferrujar, adicione mais um pouco de cal até neutralizar o pH para 7.0.",
      "Coe e coloque no pulverizador."
    ],
    application: "Pulverize as plantas nas horas frescas da tarde a cada 15 dias em épocas de chuvas intensas ou umidade alta no solo."
  },
  {
    id: "repelente-alho-pimenta",
    title: "Bioprotetor de Alho, Pimenta e Sabão de Coco",
    category: "controle",
    categoryLabel: "Controle Biológico & Defesa",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    summary: "Repelente botânico e inseticida ecológico de contato para proteção contra pragas sem agredir as abelhas ou contaminar o solo.",
    conditionTrigger: (h, t, ph) => false,
    costEstimated: "R$ 5,00 / 10 Litros",
    savingsVsSynthetic: "100% livre de agrotóxicos venenosos",
    prepTime: "25 minutos",
    fermentationTime: "Repouso de 24h a 48h",
    shelfLife: "Até 60 dias em garrafa fechada",
    targetIssues: ["Pulgões", "Lagartas do cartucho", "Ácaros e mosca branca"],
    ingredients: [
      "100g de dentes de alho amassados",
      "50g de pimentas malaguetas ou dedo-de-moça picadas",
      "50g de sabão de coco puro ralado",
      "1 litro de álcool 70% ou água morna",
      "9 litros de água para diluição final"
    ],
    instructions: [
      "Bata o alho e as pimentas com o álcool no liquidificador por 2 minutos.",
      "Deixe a mistura em maceração em garrafa plástica escura por 48 horas.",
      "Dissolva o sabão de coco ralado em 1 litro de água morna (o sabão age como fixador natural da calda nas folhas).",
      "Misture a tintura de alho e pimenta coada com a água com sabão e complete com água até 10 litros."
    ],
    application: "Pulverize sobre e sob as folhas no final da tarde uma vez por semana na presença de pragas."
  }
];

// 3. AMOSTRAS INICIAIS DE TESTE PARA HISTÓRICO
const DEFAULT_SAMPLE_HISTORY = [
  {
    id: "hist-001",
    timestamp: "2026-11-09T14:30:00",
    plotName: "Canteiro 1 - Alface Crespa (SESI Agro)",
    cropKey: "hortalicas",
    cropName: "Hortaliças & Folhosas",
    humidity: 42.5,
    temp: 26.8,
    ph: 5.4,
    status: "warning",
    statusText: "Atenção (Solo Ácido / Umidade Baixa)",
    healthScore: 68,
    recommendedRecipeId: "calda-cinzas",
    recommendedRecipeTitle: "Calda de Cinzas & Sabão Neutro",
    notes: "Medição realizada com o kit TerraSense v1.2 na horta modelo de Hortolândia."
  },
  {
    id: "hist-002",
    timestamp: "2026-11-09T17:15:00",
    plotName: "Talhão 3 - Tomateiro Cereja",
    cropKey: "tomateiro",
    cropName: "Tomateiro",
    humidity: 68.2,
    temp: 23.4,
    ph: 6.4,
    status: "ideal",
    statusText: "Condição Ideal",
    healthScore: 96,
    recommendedRecipeId: "supermagro-adaptado",
    recommendedRecipeTitle: "Biofertilizante Supermagro Enriquecido",
    notes: "Solo com excelente equilíbrio hídrico e pH neutro para frutificação."
  },
  {
    id: "hist-003",
    timestamp: "2026-11-10T08:45:00",
    plotName: "Área de Raízes - Mandioca de Mesa",
    cropKey: "mandioca",
    cropName: "Mandioca & Raízes",
    humidity: 34.0,
    temp: 31.2,
    ph: 5.1,
    status: "danger",
    statusText: "Crítico (Seco, Quente e Muito Ácido)",
    healthScore: 42,
    recommendedRecipeId: "mulching-babosa",
    recommendedRecipeTitle: "Cobertura Morta Protetora & Hidrogel de Babosa",
    notes: "Solo exposto sem cobertura vegetal. Necessário mulching urgente."
  }
];

// 4. MOTOR INTELIGENTE DE DIAGNÓSTICO DO SOLO
function analyzeSoilHealth(humidity, temp, ph, cropKey = 'hortalicas') {
  const crop = CROPS_DATABASE[cropKey] || CROPS_DATABASE.hortalicas;

  let hStatus = 'ideal';
  let tStatus = 'ideal';
  let phStatus = 'ideal';

  let issues = [];
  let actions = [];

  // Análise de Umidade
  if (humidity < crop.idealHumidity.min - 15) {
    hStatus = 'danger';
    issues.push(`Umidade criticamente baixa (${humidity.toFixed(1)}%). Estresse hídrico severo.`);
    actions.push(`Aplicar cobertura morta (mulching) e irrigação lenta.`);
  } else if (humidity < crop.idealHumidity.min) {
    hStatus = 'warning';
    issues.push(`Umidade abaixo da faixa recomendada para ${crop.name} (${crop.idealHumidity.min}% - ${crop.idealHumidity.max}%).`);
    actions.push(`Elevar a frequência de irrigação e proteger o solo.`);
  } else if (humidity > crop.idealHumidity.max + 12) {
    hStatus = 'danger';
    issues.push(`Umidade excessiva e risco de encharcamento (${humidity.toFixed(1)}%). Asfixia radicular.`);
    actions.push(`Melhorar a drenagem de valetas e aplicar biofertilizante protetor fúngico.`);
  } else if (humidity > crop.idealHumidity.max) {
    hStatus = 'warning';
    issues.push(`Solo muito úmido para a cultura.`);
    actions.push(`Suspender regas imediatas até normalização.`);
  }

  // Análise de Temperatura
  if (temp > crop.idealTemp.max + 5) {
    tStatus = 'danger';
    issues.push(`Temperatura do solo muito elevada (${temp.toFixed(1)}°C). Inibe a microbiota.`);
    actions.push(`Sombreamento agroflorestal ou mulching espesso de palhada.`);
  } else if (temp > crop.idealTemp.max) {
    tStatus = 'warning';
    issues.push(`Temperatura acima do ideal biológico.`);
  } else if (temp < crop.idealTemp.min - 5) {
    tStatus = 'warning';
    issues.push(`Temperatura do solo fria (${temp.toFixed(1)}°C), reduzindo velocidade de absorção de nutrientes.`);
  }

  // Análise de pH
  let phLabel = 'Neutro / Equilibrado';
  if (ph < 4.8) {
    phStatus = 'danger';
    phLabel = 'Fortemente Ácido';
    issues.push(`pH excessivamente ácido (${ph.toFixed(2)}). Alumínio tóxico ativo no solo.`);
    actions.push(`Correção urgente com Calda de Cinzas ou Composto Alcalino.`);
  } else if (ph < crop.idealPh.min) {
    phStatus = 'warning';
    phLabel = 'Moderadamente Ácido';
    issues.push(`pH abaixo do recomendado (${crop.idealPh.min} a ${crop.idealPh.max}). Reduz absorção de fósforo.`);
    actions.push(`Aplicação de cinzas vegetais ou biofertilizante enriquecido com casca de ovo.`);
  } else if (ph > crop.idealPh.max + 0.8) {
    phStatus = 'warning';
    phLabel = 'Alcalino';
    issues.push(`pH elevado (${ph.toFixed(2)}). Pode indisponibilizar ferro, manganês e zinco.`);
    actions.push(`Incorporação de matéria orgânica ácida fermentada (compostagem e Bokashi).`);
  } else {
    phLabel = 'Ideal Agroecológico';
  }

  // Cálculo da pontuação geral de saúde (0 a 100)
  let penalty = 0;
  if (hStatus === 'danger') penalty += 35;
  else if (hStatus === 'warning') penalty += 15;

  if (tStatus === 'danger') penalty += 25;
  else if (tStatus === 'warning') penalty += 10;

  if (phStatus === 'danger') penalty += 40;
  else if (phStatus === 'warning') penalty += 20;

  const healthScore = Math.max(10, Math.min(100, 100 - penalty));

  let overallStatus = 'ideal';
  let overallBadge = 'badge-ideal';
  let overallTitle = 'Solo em Condição Ideal';

  if (healthScore < 50) {
    overallStatus = 'danger';
    overallBadge = 'badge-danger';
    overallTitle = 'Crítico: Intervenção Urgente Necessária';
  } else if (healthScore < 80) {
    overallStatus = 'warning';
    overallBadge = 'badge-warning';
    overallTitle = 'Atenção: Correção Agroecológica Recomendada';
  }

  // Seleção Inteligente da Receita Mais Indicada
  let topRecipe = BIOINSUMOS_RECIPES[1]; // Supermagro padrão
  if (ph < 5.8) {
    topRecipe = BIOINSUMOS_RECIPES.find(r => r.id === 'calda-cinzas') || topRecipe;
  } else if (humidity < 45 || temp > 28) {
    topRecipe = BIOINSUMOS_RECIPES.find(r => r.id === 'mulching-babosa') || topRecipe;
  } else if (humidity > 75) {
    topRecipe = BIOINSUMOS_RECIPES.find(r => r.id === 'calda-bordalesa') || topRecipe;
  } else if (healthScore < 75) {
    topRecipe = BIOINSUMOS_RECIPES.find(r => r.id === 'bokashi-residuos') || topRecipe;
  }

  return {
    crop,
    cropKey,
    healthScore,
    overallStatus,
    overallBadge,
    overallTitle,
    phLabel,
    hStatus,
    tStatus,
    phStatus,
    issues: issues.length ? issues : ['Solo em excelente harmonia biológica e mineral.'],
    actions: actions.length ? actions : ['Manter regas regulares e adubação orgânica de manutenção com Supermagro.'],
    topRecipe
  };
}

