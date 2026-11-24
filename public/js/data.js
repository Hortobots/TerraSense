/**
 * ============================================================================
 * TerraSense - Banco de Dados de Culturas, Bioinsumos e Motor Agroecológico
 * FLL - SESI Under Construction Hortolândia
 * ============================================================================
 * Análise Integrada dos 3 Pilares:
 * 1. SOLO: Umidade (%) e pH
 * 2. AR: Temperatura (°C) e Umidade do Ar (%) via DHT11
 * 3. LUZ: Luminosidade / Radiação Solar (%) via LDR
 * ============================================================================
 */

// 1. BANCO DE DADOS EXPANDIDO DE CULTURAS AGRÍCOLAS
const CROPS_DATABASE = {
  hortalicas: {
    name: "Hortaliças & Folhosas (Alface, Rúcula, Couve)",
    category: "Folhosas",
    icon: "🥬",
    idealHumidity: { min: 60, max: 80, unit: "%" },
    idealTemp: { min: 16, max: 25, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    idealLight: { min: 35, max: 70, label: "Meia-Sombra a Sol Moderado (35% a 70%)", type: "meia_sombra" },
    idealAirHumidity: { min: 55, max: 85, unit: "%" },
    cycleDays: "30 a 50 dias",
    description: "Culturas de raízes superficiais, altamente sensíveis a estresse hídrico e sol excessivo direto.",
    criticalFactors: ["Umidade constante sem encharcamento", "pH próximo ao neutro", "Proteção contra sol escaldante no verão"],
    goodCompanionPlants: ["Cenoura", "Rabanete", "Cebolinha", "Morango"],
    spacing: "25cm x 25cm"
  },
  tomateiro: {
    name: "Tomateiro (Mesa e Rasteiro)",
    category: "Frutos / Solanáceas",
    icon: "🍅",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 20, max: 28, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    idealLight: { min: 65, max: 100, label: "Pleno Sol (65% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 50, max: 75, unit: "%" },
    cycleDays: "90 a 120 dias",
    description: "Exige muita luz solar direta, calor moderado e disponibilidade de Cálcio solúvel para evitar fundo preto.",
    criticalFactors: ["Cálcio prontamente assimilável", "Evitar molhar as folhas (fungos)", "Potássio na frutificação"],
    goodCompanionPlants: ["Manjericão", "Cebolinha", "Cenoura"],
    spacing: "50cm x 100cm (com tutoramento)"
  },
  milho: {
    name: "Milho Verde & Pipoca",
    category: "Grãos / Gramíneas",
    icon: "🌽",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 22, max: 32, unit: "°C" },
    idealPh: { min: 5.5, max: 6.8 },
    idealLight: { min: 70, max: 100, label: "Pleno Sol Intenso (70% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 45, max: 75, unit: "%" },
    cycleDays: "75 a 90 dias",
    description: "Cultura rústica e vigorosa com altíssima taxa fotossintética C4; necessita de bastante luz direta e calor.",
    criticalFactors: ["Aporte de biomassa", "Fósforo disponível no enraizamento", "Nitrogênio e água na pendoação"],
    goodCompanionPlants: ["Feijão (fixa nitrogênio)", "Abóbora (cobertura do solo)"],
    spacing: "25cm x 80cm em blocos polinizadores"
  },
  feijao: {
    name: "Feijão Comum / Carioca",
    category: "Leguminosas",
    icon: "🫘",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 18, max: 28, unit: "°C" },
    idealPh: { min: 6.0, max: 6.5 },
    idealLight: { min: 60, max: 95, label: "Pleno Sol (60% a 95%)", type: "pleno_sol" },
    idealAirHumidity: { min: 50, max: 75, unit: "%" },
    cycleDays: "65 a 85 dias",
    description: "Leguminosa chave da agroecologia que fixa nitrogênio do ar no solo em simbiose com bactérias Rhizobium.",
    criticalFactors: ["Inoculação de microbiota benéfica", "Sensível ao encharcamento radicular", "pH balanceado"],
    goodCompanionPlants: ["Milho", "Abóbora", "Repolho"],
    spacing: "10cm x 40cm"
  },
  mandioca: {
    name: "Mandioca de Mesa (Aipim / Macaxeira)",
    category: "Raízes Tuberosas",
    icon: "🥔",
    idealHumidity: { min: 40, max: 65, unit: "%" },
    idealTemp: { min: 20, max: 32, unit: "°C" },
    idealPh: { min: 5.0, max: 6.8 },
    idealLight: { min: 65, max: 100, label: "Pleno Sol (65% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 40, max: 75, unit: "%" },
    cycleDays: "8 a 12 meses",
    description: "Cultura extremamente rústica, tolerante a solos ácidos e períodos secos, excelente para recuperação de áreas.",
    criticalFactors: ["Solo fofo e descompactado", "Drenagem eficiente", "Manejo de plantas espontâneas nos primeiros 90 dias"],
    goodCompanionPlants: ["Feijão-de-porco", "Milho nos primeiros meses"],
    spacing: "80cm x 100cm"
  },
  morango: {
    name: "Morango Agroecológico",
    category: "Pequenos Frutos",
    icon: "🍓",
    idealHumidity: { min: 65, max: 80, unit: "%" },
    idealTemp: { min: 15, max: 24, unit: "°C" },
    idealPh: { min: 5.5, max: 6.5 },
    idealLight: { min: 45, max: 80, label: "Sol Suave / Meia-Sombra Fresca (45% a 80%)", type: "meia_sombra" },
    idealAirHumidity: { min: 55, max: 75, unit: "%" },
    cycleDays: "60 a 90 dias",
    description: "Sensível a calor intenso e solo seco; floresce e produz melhor sob clima ameno e canteiros com farta palhada.",
    criticalFactors: ["Irrigação por gotejamento na raiz", "Sem contato do fruto com terra úmida", "Microbiota protetora foliar"],
    goodCompanionPlants: ["Cebolinha", "Alho", "Espinafre"],
    spacing: "30cm x 35cm"
  },
  cenoura_beterraba: {
    name: "Cenoura & Beterraba",
    category: "Raízes Comestíveis",
    icon: "🥕",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 16, max: 24, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    idealLight: { min: 50, max: 85, label: "Sol Direto a Meia-Sombra (50% a 85%)", type: "pleno_sol" },
    idealAirHumidity: { min: 50, max: 80, unit: "%" },
    cycleDays: "70 a 90 dias",
    description: "Demandam solo arenoso ou bem descompactado sem pedras para as raízes crescerem retas e adocicadas.",
    criticalFactors: ["Solo fofo e sem pedregulhos", "Sem excesso de nitrogênio recente (evita raízes bifurcadas)", "Rega suave constante"],
    goodCompanionPlants: ["Alface", "Alecrim", "Tomate"],
    spacing: "8cm x 20cm"
  },
  pimentao_berinjela: {
    name: "Pimentão & Berinjela",
    category: "Frutos / Solanáceas",
    icon: "🫑",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 21, max: 30, unit: "°C" },
    idealPh: { min: 6.0, max: 6.8 },
    idealLight: { min: 65, max: 100, label: "Pleno Sol (65% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 50, max: 75, unit: "%" },
    cycleDays: "90 a 110 dias",
    description: "Apreciam calor e pleno sol para floração vigorosa; não toleram geadas nem solo com drenagem deficiente.",
    criticalFactors: ["Calor e sol constante", "Adubação rica em matéria orgânica e fósforo", "Proteção contra vento forte"],
    goodCompanionPlants: ["Manjericão", "Cebola", "Cenoura"],
    spacing: "50cm x 80cm"
  },
  ervas_aromaticas: {
    name: "Ervas & Aromáticas (Alecrim, Manjericão, Hortelã)",
    category: "Ervas Medicinais / Condimentos",
    icon: "🌿",
    idealHumidity: { min: 45, max: 70, unit: "%" },
    idealTemp: { min: 18, max: 30, unit: "°C" },
    idealPh: { min: 6.0, max: 7.2 },
    idealLight: { min: 40, max: 95, label: "Sol a Meia-Sombra Adaptável (40% a 95%)", type: "adaptavel" },
    idealAirHumidity: { min: 40, max: 80, unit: "%" },
    cycleDays: "40 a 60 dias (colheita contínua)",
    description: "Plantas medicinais e repelentes naturais de pragas, atraem abelhas polinizadoras e enriquecem a biodiversidade.",
    criticalFactors: ["Drenagem impecável", "Sol direto potencializa óleos essenciais aromáticos", "Podas de estímulo frequentes"],
    goodCompanionPlants: ["Tomateiro", "Pimentão", "Folhosas"],
    spacing: "30cm x 40cm"
  },
  cafe: {
    name: "Café Arábica / Agroflorestal",
    category: "Perenes / Agrofloresta",
    icon: "☕",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 19, max: 25, unit: "°C" },
    idealPh: { min: 5.5, max: 6.5 },
    idealLight: { min: 40, max: 75, label: "Luz Filtrada Agroflorestal (40% a 75%)", type: "meia_sombra" },
    idealAirHumidity: { min: 60, max: 80, unit: "%" },
    cycleDays: "Perene",
    description: "Arbusto que se beneficia enormemente de sombreamento de árvores nativas, serrapilheira e consórcio sustentável.",
    criticalFactors: ["Cobertura orgânica permanente", "Microbiota micorrízica", "Evitar calor extremo direto no colo"],
    goodCompanionPlants: ["Banana", "Ingazeiro", "Feijão-guandu"],
    spacing: "1m x 2.5m"
  },
  frutiferas: {
    name: "Frutíferas (Citros, Banana, Goiaba)",
    category: "Frutas Perenes",
    icon: "🍊",
    idealHumidity: { min: 55, max: 75, unit: "%" },
    idealTemp: { min: 20, max: 29, unit: "°C" },
    idealPh: { min: 5.8, max: 6.8 },
    idealLight: { min: 65, max: 100, label: "Pleno Sol (65% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 50, max: 80, unit: "%" },
    cycleDays: "Perene",
    description: "Demandam nutrição profunda de micronutrientes e biologia ativa no horizonte do solo ao redor da copa.",
    criticalFactors: ["Adubação circular na projeção da copa", "Mulching de poda triturada", "Biofertilizantes aeróbios regulares"],
    goodCompanionPlants: ["Leguminosas rasteiras", "Mandioca", "Crotalária"],
    spacing: "3m a 5m entre mudas"
  },
  abobora_melancia: {
    name: "Abóbora, Moranga & Melancia",
    category: "Cucurbitáceas Rasteiras",
    icon: "🎃",
    idealHumidity: { min: 50, max: 70, unit: "%" },
    idealTemp: { min: 22, max: 32, unit: "°C" },
    idealPh: { min: 5.8, max: 6.8 },
    idealLight: { min: 70, max: 100, label: "Pleno Sol Intenso (70% a 100%)", type: "pleno_sol" },
    idealAirHumidity: { min: 45, max: 75, unit: "%" },
    cycleDays: "85 a 120 dias",
    description: "Excelentes protetoras vivas do solo: suas folhas largas cobrem o chão, reduzindo evaporação e ervas invasoras.",
    criticalFactors: ["Sol abundante o dia todo", "Polinização cruzada por abelhas", "Solo bem drenado"],
    goodCompanionPlants: ["Milho", "Feijão (Sistema Milpa / 3 Irmãs)"],
    spacing: "1.5m x 2.0m"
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
    timestamp: "2026-11-20T10:30:00",
    plotName: "Canteiro 1 - Alface & Rúcula (SESI Agro)",
    cropKey: "hortalicas",
    cropName: "Hortaliças & Folhosas",
    humidity: 65.4,
    temp: 23.8,
    ph: 6.45,
    airHumidity: 64.0,
    light: 58.0,
    status: "ideal",
    statusText: "Condição Ideal (Meia-Sombra Perfeita)",
    healthScore: 95,
    recommendedCrop: "Hortaliças & Folhosas",
    recommendedRecipeId: "supermagro-adaptado",
    recommendedRecipeTitle: "Biofertilizante Supermagro Enriquecido",
    notes: "Medição matinal realizada com kit TerraSense v2.0 na horta educativa de Hortolândia."
  },
  {
    id: "hist-002",
    timestamp: "2026-11-21T14:15:00",
    plotName: "Talhão 2 - Tomate & Pimentão",
    cropKey: "tomateiro",
    cropName: "Tomateiro",
    humidity: 58.2,
    temp: 27.4,
    ph: 6.30,
    airHumidity: 52.0,
    light: 88.0,
    status: "ideal",
    statusText: "Pleno Sol e Solo Fértil",
    healthScore: 92,
    recommendedCrop: "Tomateiro & Milho",
    recommendedRecipeId: "calcio-casca-ovo",
    recommendedRecipeTitle: "Biofertilizante de Casca de Ovo e Vinagre",
    notes: "Excelente radiação solar. Adicionado acetato de cálcio foliar para prevenir necrose apical."
  },
  {
    id: "hist-003",
    timestamp: "2026-11-22T09:45:00",
    plotName: "Área Degradada - Solo Ácido & Seco",
    cropKey: "mandioca",
    cropName: "Mandioca & Raízes",
    humidity: 32.0,
    temp: 31.5,
    ph: 5.10,
    airHumidity: 38.0,
    light: 92.0,
    status: "danger",
    statusText: "Crítico (Ácido, Seco e Calor)",
    healthScore: 40,
    recommendedCrop: "Mandioca (após calagem)",
    recommendedRecipeId: "calda-cinzas",
    recommendedRecipeTitle: "Calda de Cinzas & Sabão Neutro",
    notes: "Solo exposto sem cobertura vegetal. Necessário mulching urgente e correção de acidez."
  }
];

// 4. MOTOR INTELIGENTE DE RECOMENDAÇÃO: O QUE PLANTAR NESSA TERRA?
/**
 * Analisa os 3 pilares simultaneamente (Solo, Ar, Luz) e retorna
 * um ranking de compatibilidade de todas as culturas do catálogo.
 */
function recommendBestCrops(soilMoisture, soilPh, airTemp, airHumidity = 60, lightLevel = 60) {
  const results = [];

  for (const [key, crop] of Object.entries(CROPS_DATABASE)) {
    // 1. Pontuação de Umidade do Solo (0 a 25 pontos)
    let moistureScore = 25;
    if (soilMoisture < crop.idealHumidity.min) {
      const diff = crop.idealHumidity.min - soilMoisture;
      moistureScore = Math.max(0, 25 - (diff * 1.0));
    } else if (soilMoisture > crop.idealHumidity.max) {
      const diff = soilMoisture - crop.idealHumidity.max;
      moistureScore = Math.max(0, 25 - (diff * 1.2));
    }

    // 2. Pontuação de pH do Solo (0 a 25 pontos)
    let phScore = 25;
    if (soilPh < crop.idealPh.min) {
      const diff = crop.idealPh.min - soilPh;
      phScore = Math.max(0, 25 - (diff * 22)); // Penalidade rápida para acidez extrema
    } else if (soilPh > crop.idealPh.max) {
      const diff = soilPh - crop.idealPh.max;
      phScore = Math.max(0, 25 - (diff * 18));
    }

    // 3. Pontuação de Temperatura do Ar (0 a 25 pontos)
    let tempScore = 25;
    if (airTemp < crop.idealTemp.min) {
      const diff = crop.idealTemp.min - airTemp;
      tempScore = Math.max(0, 25 - (diff * 2.5));
    } else if (airTemp > crop.idealTemp.max) {
      const diff = airTemp - crop.idealTemp.max;
      tempScore = Math.max(0, 25 - (diff * 2.5));
    }

    // 4. Pontuação de Luz / Luminosidade LDR (0 a 25 pontos)
    let lightScore = 25;
    if (crop.idealLight) {
      if (lightLevel < crop.idealLight.min) {
        const diff = crop.idealLight.min - lightLevel;
        lightScore = Math.max(0, 25 - (diff * 0.8));
      } else if (lightLevel > crop.idealLight.max) {
        const diff = lightLevel - crop.idealLight.max;
        lightScore = Math.max(0, 25 - (diff * 0.6));
      }
    }

    // Pontuação Global (0 a 100%)
    const compatibilityScore = Math.round(moistureScore + phScore + tempScore + lightScore);

    // Diagnósticos individuais dos pilares
    const pillarDiagnosis = [];

    // Análise de Luz
    if (crop.idealLight) {
      if (lightLevel >= crop.idealLight.min && lightLevel <= crop.idealLight.max) {
        pillarDiagnosis.push({ pillar: 'luz', status: 'ok', text: `Luz atual (${lightLevel.toFixed(0)}%) perfeita para ${crop.idealLight.label}.` });
      } else if (lightLevel < crop.idealLight.min) {
        pillarDiagnosis.push({ pillar: 'luz', status: 'low', text: `Pouca luz (${lightLevel.toFixed(0)}%). Cultura demanda ${crop.idealLight.label}.` });
      } else {
        pillarDiagnosis.push({ pillar: 'luz', status: 'high', text: `Sol muito intenso (${lightLevel.toFixed(0)}%) para esta folhosa/cultura.` });
      }
    }

    // Análise de Solo
    if (soilMoisture >= crop.idealHumidity.min && soilMoisture <= crop.idealHumidity.max) {
      pillarDiagnosis.push({ pillar: 'solo_umid', status: 'ok', text: `Umidade do solo (${soilMoisture.toFixed(1)}%) na faixa ideal.` });
    } else if (soilMoisture < crop.idealHumidity.min) {
      pillarDiagnosis.push({ pillar: 'solo_umid', status: 'low', text: `Solo seco para a cultura. Necessita irrigação.` });
    } else {
      pillarDiagnosis.push({ pillar: 'solo_umid', status: 'high', text: `Solo excessivamente úmido/encharcado.` });
    }

    if (soilPh >= crop.idealPh.min && soilPh <= crop.idealPh.max) {
      pillarDiagnosis.push({ pillar: 'solo_ph', status: 'ok', text: `pH ${soilPh.toFixed(2)} ideal para absorção de nutrientes.` });
    } else if (soilPh < crop.idealPh.min) {
      pillarDiagnosis.push({ pillar: 'solo_ph', status: 'low', text: `Solo ácido (pH ${soilPh.toFixed(2)}). Recomenda-se Calda de Cinzas.` });
    } else {
      pillarDiagnosis.push({ pillar: 'solo_ph', status: 'high', text: `pH elevado (alcalino). Recomenda-se matéria orgânica ácida.` });
    }

    // Análise de Clima / Ar
    if (airTemp >= crop.idealTemp.min && airTemp <= crop.idealTemp.max) {
      pillarDiagnosis.push({ pillar: 'ar_temp', status: 'ok', text: `Temperatura do ar (${airTemp.toFixed(1)}°C) em faixa de conforto biológico.` });
    } else if (airTemp > crop.idealTemp.max) {
      pillarDiagnosis.push({ pillar: 'ar_temp', status: 'high', text: `Calor excessivo (${airTemp.toFixed(1)}°C) pode causar queima das bordas e florescimento precoce.` });
    } else {
      pillarDiagnosis.push({ pillar: 'ar_temp', status: 'low', text: `Frio (${airTemp.toFixed(1)}°C) retarda o ciclo vegetativo.` });
    }

    // Status geral de recomendação
    let status = 'ideal';
    let statusBadge = 'badge-ideal';
    let statusLabel = '🌟 Altamente Recomendada';

    if (compatibilityScore < 55) {
      status = 'unfavorable';
      statusBadge = 'badge-danger';
      statusLabel = '🚫 Desfavorável no Momento';
    } else if (compatibilityScore < 78) {
      status = 'warning';
      statusBadge = 'badge-warning';
      statusLabel = '⚠️ Viável com Manejo';
    }

    results.push({
      key,
      crop,
      compatibilityScore,
      status,
      statusBadge,
      statusLabel,
      scores: {
        moisture: Math.round((moistureScore / 25) * 100),
        ph: Math.round((phScore / 25) * 100),
        temp: Math.round((tempScore / 25) * 100),
        light: Math.round((lightScore / 25) * 100)
      },
      pillarDiagnosis
    });
  }

  // Ordena por maior compatibilidade decrescente
  results.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  return results;
}

// 5. MOTOR DE DIAGNÓSTICO DO SOLO E AMBIENTE (INTEGRADO COM DHT11 E LDR)
function analyzeSoilHealth(humidity, temp, ph, cropKey = 'hortalicas', airHumidity = 60, light = 60) {
  const crop = CROPS_DATABASE[cropKey] || CROPS_DATABASE.hortalicas;

  let hStatus = 'ideal';
  let tStatus = 'ideal';
  let phStatus = 'ideal';
  let lightStatus = 'ideal';

  let issues = [];
  let actions = [];

  // Análise de Umidade do Solo
  if (humidity < crop.idealHumidity.min - 15) {
    hStatus = 'danger';
    issues.push(`Umidade do solo criticamente baixa (${humidity.toFixed(1)}%). Estresse hídrico severo.`);
    actions.push(`Aplicar cobertura morta (mulching) e irrigação lenta.`);
  } else if (humidity < crop.idealHumidity.min) {
    hStatus = 'warning';
    issues.push(`Umidade abaixo da faixa recomendada para ${crop.name} (${crop.idealHumidity.min}% - ${crop.idealHumidity.max}%).`);
    actions.push(`Elevar a frequência de irrigação e proteger o solo com palhada.`);
  } else if (humidity > crop.idealHumidity.max + 12) {
    hStatus = 'danger';
    issues.push(`Umidade excessiva e risco de encharcamento (${humidity.toFixed(1)}%). Asfixia radicular.`);
    actions.push(`Melhorar a drenagem de valetas e aplicar calda protetora fúngica.`);
  } else if (humidity > crop.idealHumidity.max) {
    hStatus = 'warning';
    issues.push(`Solo muito úmido para a cultura.`);
    actions.push(`Suspender regas imediatas até normalização dos poros.`);
  }

  // Análise de Temperatura do Ar / Solo
  if (temp > crop.idealTemp.max + 5) {
    tStatus = 'danger';
    issues.push(`Temperatura muito elevada (${temp.toFixed(1)}°C). Acelera evapotranspiração.`);
    actions.push(`Providenciar sombreamento com sombrite ou consórcio agroflorestal.`);
  } else if (temp > crop.idealTemp.max) {
    tStatus = 'warning';
    issues.push(`Temperatura acima da média de conforto térmico.`);
  } else if (temp < crop.idealTemp.min - 5) {
    tStatus = 'warning';
    issues.push(`Temperatura fria (${temp.toFixed(1)}°C), reduzindo velocidade de absorção de nutrientes.`);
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

  // Análise de Luz (LDR)
  let lightClass = "Pleno Sol";
  if (light < 35) {
    lightClass = "Sombra / Baixa Luz";
    if (crop.idealLight && crop.idealLight.type === 'pleno_sol') {
      lightStatus = 'warning';
      issues.push(`Luminosidade baixa (${light.toFixed(0)}%) para ${crop.name}, que exige pleno sol.`);
      actions.push(`Reposicionar canteiro ou realizar poda de sombreamento.`);
    }
  } else if (light <= 65) {
    lightClass = "Meia-Sombra";
  } else {
    lightClass = "Pleno Sol";
    if (crop.idealLight && crop.idealLight.type === 'meia_sombra' && temp > 27) {
      lightStatus = 'warning';
      issues.push(`Sol muito intenso (${light.toFixed(0)}%) com calor elevado pode queimar folhas tenras.`);
      actions.push(`Utilizar tela de sombreamento 30% ou plantar sob copa de árvores.`);
    }
  }

  // Cálculo da pontuação geral de saúde (0 a 100)
  let penalty = 0;
  if (hStatus === 'danger') penalty += 35;
  else if (hStatus === 'warning') penalty += 15;

  if (tStatus === 'danger') penalty += 25;
  else if (tStatus === 'warning') penalty += 10;

  if (phStatus === 'danger') penalty += 40;
  else if (phStatus === 'warning') penalty += 20;

  if (lightStatus === 'warning') penalty += 10;

  const healthScore = Math.max(10, Math.min(100, 100 - penalty));

  let overallStatus = 'ideal';
  let overallBadge = 'badge-ideal';
  let overallTitle = 'Solo e Ambiente em Condição Ideal';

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
    lightClass,
    hStatus,
    tStatus,
    phStatus,
    lightStatus,
    issues: issues.length ? issues : ['Solo e microclima em excelente harmonia biológica e mineral.'],
    actions: actions.length ? actions : ['Manter regas regulares e adubação orgânica de manutenção com Supermagro.'],
    topRecipe
  };
}
