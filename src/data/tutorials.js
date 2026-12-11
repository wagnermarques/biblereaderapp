/**
 * Catálogo de tutoriais passo a passo de cada funcionalidade do BibleReaderApp.
 * Quando um vídeo for publicado no YouTube, preencha `youtubeUrl` com o link oficial.
 */

export const TUTORIALS = [
  {
    id: 'referencias-cruzadas',
    title: 'Referências Cruzadas',
    summary:
      'Descubra passagens paralelas em toda a Bíblia ordenadas por relevância, já exibidas na sua tradução em português.',
    icon: 'travel_explore',
    duration: '~3 min',
    youtubeUrl: null,
    routeHref: '#/estudos',
    routeLabel: 'Abrir Estudos',
    steps: [
      {
        title: '1. Acesse pelos Temas de Estudo (ou por qualquer versículo)',
        description:
          'No menu lateral, abra Estudos → Temas & Teologia. Você também pode abrir as referências cruzadas diretamente pela Busca ou durante a leitura de qualquer capítulo.',
        image: 'tutorials/images/01-estudos-lista.png',
        imageAlt: 'Lista de Temas de Estudo e Teologia',
      },
      {
        title: '2. Toque no ícone de estudo de uma passagem-chave',
        description:
          'Dentro de um estudo, role até "Passagens-Chave Sugeridas" e toque no ícone de lupa/globo ao lado da referência desejada (por exemplo, João 3:16).',
        image: 'tutorials/images/02-estudos-detalhe.png',
        imageAlt: 'Passagens-Chave Sugeridas com botão de estudo aprofundado',
      },
      {
        title: '3. Leia as referências relacionadas na sua tradução',
        description:
          'Na aba "Referências", o aplicativo lista passagens paralelas do Treasury of Scripture Knowledge / OpenBible ordenadas por relevância, carregando os versículos na tradução ativa em português.',
        image: 'tutorials/images/03-estudo-referencias-cruzadas.png',
        imageAlt: 'Diálogo Estudo em João 3:16 exibindo referências cruzadas',
      },
      {
        title: '4. Salte direto para o capítulo paralelo',
        description:
          'Toque em qualquer cartão de referência (como Romanos 5:8) para fechar o diálogo e abrir o livro, capítulo e versículo correspondente já destacado na tela.',
        image: 'tutorials/images/04-navegacao-versiculo-relacionado.png',
        imageAlt: 'Leitor aberto em Romanos 5:8',
      },
      {
        title: '5. Caminho rápido pela Busca ou Leitura',
        description:
          'Na Busca, toque nos três pontinhos (⋮) de um resultado — ou pressione o versículo por alguns instantes — e escolha "Estudo Aprofundado (Referências, Comentários & Strong)".',
        image: 'tutorials/images/05-busca-menu-estudo.png',
        imageAlt: 'Menu de opções do versículo na Busca',
      },
    ],
  },
  {
    id: 'temas-estudo',
    title: 'Temas de Estudo, Controvérsias & Teologia Sistemática',
    summary:
      'Organize seus estudos com controvérsias teológicas prontas, divisões da Teologia Sistemática, Índice Temático de Nave e tópicos próprios.',
    icon: 'school',
    duration: '~4 min',
    youtubeUrl: null,
    routeHref: '#/estudos',
    routeLabel: 'Ir para Temas & Teologia',
    steps: [
      {
        title: '1. Explore as controvérsias teológicas iniciais',
        description:
          'Ao abrir Estudos → Temas & Teologia pela primeira vez, você já encontra 5 controvérsias clássicas cadastradas (como Graça Soberana vs. Livre-Arbítrio, Dons Espirituais e Escatologia).',
        image: 'tutorials/images/01-estudos-lista.png',
        imageAlt: 'Tela inicial de Temas de Estudo e Teologia',
      },
      {
        title: '2. Adicione temas da Teologia Sistemática ou Índice de Nave',
        description:
          'Use os botões "Teologia Sistemática" (10 divisões clássicas) ou "Índice Temático (Nave)" no topo para importar novos estudos em um toque, ou toque em "Novo tópico" para criar o seu.',
      },
      {
        title: '3. Conecte tags e registre suas anotações',
        description:
          'Dentro de cada tema, gerencie as tags do tópico, consulte as Passagens-Chave Sugeridas, vincule um documento do Google Docs ou escreva suas anotações com salvamento automático.',
        image: 'tutorials/images/02-estudos-detalhe.png',
        imageAlt: 'Detalhes do tema de estudo',
      },
    ],
  },
  {
    id: 'marcacoes-tags',
    title: 'Marcações Coloridas & Tags',
    summary:
      'Destaque trechos durante a leitura, organize tudo por livro ou por tag e vincule automaticamente aos seus Temas de Estudo.',
    icon: 'bookmarks',
    duration: '~3 min',
    youtubeUrl: null,
    routeHref: '#/marcacoes',
    routeLabel: 'Ver Meus Destaques',
    steps: [
      {
        title: '1. Selecione o texto durante a leitura',
        description:
          'Em qualquer capítulo, selecione uma palavra ou frase. A barra flutuante de cores aparecerá na tela: escolha uma cor para salvar o destaque.',
      },
      {
        title: '2. Adicione tags na hora pelo atalho "+ Tags / Estudo"',
        description:
          'Logo após salvar uma marcação, toque em "+ Tags / Estudo" na notificação que aparece na base da tela — ou abra as opções da marcação — para escolher tags dos seus temas de estudo.',
      },
      {
        title: '3. Agrupe e filtre em "Meus destaques"',
        description:
          'Acesse Marcações → Meus destaques no menu lateral para alternar entre agrupamento por Livro ou por Tag, expandir o versículo completo e abrir o capítulo no ponto exato.',
      },
    ],
  },
  {
    id: 'comentarios-original',
    title: 'Comentários Abertos, Interlinear & Léxico Strong',
    summary:
      'Consulte comentários bíblicos clássicos, analise cada palavra no Hebraico ou Grego e leia definições do léxico Strong.',
    icon: 'menu_book',
    duration: '~4 min',
    youtubeUrl: null,
    routeHref: '#/search',
    routeLabel: 'Buscar um versículo',
    steps: [
      {
        title: '1. Abra o Estudo Aprofundado de qualquer versículo',
        description:
          'Na Busca ou na Leitura, abra as opções do versículo e toque em "Estudo Aprofundado (Referências, Comentários & Strong)".',
        image: 'tutorials/images/05-busca-menu-estudo.png',
        imageAlt: 'Opção Estudo Aprofundado no menu do versículo',
      },
      {
        title: '2. Aba "Comentários"',
        description:
          'Escolha entre comentários abertos como Tyndale Open Study Notes (CC BY-SA 4.0), Matthew Henry, Jamieson-Fausset-Brown, João Calvino, Adam Clarke, John Gill e TSK.',
      },
      {
        title: '3. Aba "Original & Strong"',
        description:
          'Visualize palavra por palavra no Hebraico (AT) ou Grego (NT) com transliteração e morfologia. Toque em qualquer palavra para abrir sua definição no léxico estendido de Strong (STEPBible).',
      },
    ],
  },
  {
    id: 'pregacoes',
    title: 'Pregações & Google Docs',
    summary:
      'Crie esboços de cultos e estudos, associe versículos direto da leitura e vincule um documento do Google Docs.',
    icon: 'record_voice_over',
    duration: '~3 min',
    youtubeUrl: null,
    routeHref: '#/pregacoes',
    routeLabel: 'Abrir Pregações',
    steps: [
      {
        title: '1. Crie ou selecione uma pregação',
        description:
          'Abra Pregações no menu lateral e toque em "Nova pregação", informando a data e o título do culto (ou escolhendo uma sugestão rápida).',
      },
      {
        title: '2. Vincule versículos durante a leitura ou busca',
        description:
          'Ao selecionar um trecho no capítulo (tocando no ícone de pregação na barra flutuante) ou segurar um resultado na busca, escolha "Adicionar à pregação de hoje" ou selecione outra pregação.',
      },
      {
        title: '3. Escreva anotações ou vincule seu Google Docs',
        description:
          'Dentro da pregação, você pode redigir notas locais (salvas automaticamente) ou colar o link de um Google Docs para editar e acessar o esboço completo.',
      },
    ],
  },
  {
    id: 'biblias-leitura',
    title: 'Bíblias Livres, Busca & Leitura Offline',
    summary:
      'Alterne entre traduções livres em português e inglês, configure acessibilidade e leia mesmo sem internet.',
    icon: 'library_books',
    duration: '~2 min',
    youtubeUrl: null,
    routeHref: '#/biblias',
    routeLabel: 'Listar Bíblias',
    steps: [
      {
        title: '1. Escolha sua tradução em Bíblias → Listar Bíblias',
        description:
          'O aplicativo vem configurado com a Nova Bíblia Viva (poronbv) como padrão moderno, além de Bíblia Livre, Bíblia Portuguesa Mundial, Almeida 1911, World English Bible e Berean Standard Bible.',
      },
      {
        title: '2. Marque favoritos e versículos lidos',
        description:
          'Toque em um versículo para favoritá-lo ou toque diretamente no número do versículo para marcar/desmarcar como lido. O progresso sincroniza quando você entra com sua conta.',
      },
      {
        title: '3. Instale como PWA para uso offline',
        description:
          'Adicione o app à tela inicial do celular ou instale pelo navegador no computador. A tradução padrão e os recursos já consultados permanecem em cache offline.',
      },
    ],
  },
]
