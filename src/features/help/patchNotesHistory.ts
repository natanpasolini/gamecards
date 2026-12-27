export type PatchChange = {
  type: 'FEATURE' | 'UPDATE' | 'BUGFIX'
  label?: string
  text: string
}

export const currentRelease: {
  id: string
  group: 'RELEASE' | 'BETA'
  version: string
  summary: string
  changes: PatchChange[]
} = {
  id: '210',
  group: 'RELEASE',
  version: '2.1.0',
  summary:
    'Filtros por tipo (Jogo, DLC, Demo, EA) e distinção por tipo nas estatisticas.',
  changes: [
    {
      type: 'FEATURE',
      label: 'Filtros',
      text: 'É possivel filtrar os cards por tipo (Jogo, DLC, Demo, EA).',
    },
    {
      type: 'BUGFIX',
      label: 'Ordem da Biblioteca',
      text: 'Corrigido a ordem da biblioteca para seguir data dos cards ao invés da criação.',
    },
  ],
}

type Patch = {
  id: string
  group: 'RELEASE' | 'BETA'
  version: string
  summary?: string
  changes: PatchChange[]
}

export const patchNotes: Patch[] = [
    {
    id: '201',
    group: 'RELEASE',
    version: '2.0.1',
    summary:
      'Os cards ganharam indicadores visuais para os status Jogando e Abandonado.',
    changes: [
      {
        type: 'FEATURE',
        label: 'Fitas de status',
        text: 'Uma fita diagonal na capa exibe um controle verde-água para jogos em andamento e uma caveira vermelha para jogos abandonados.',
      },
    ],
  },
  {
    id: '200',
    group: 'RELEASE',
    version: '2.0.0',
    summary:
      'O Gamecards foi reescrito em React e TypeScript, mantendo o visual da biblioteca e a compatibilidade com os backups anteriores.',
    changes: [
      {
        type: 'UPDATE',
        label: 'Interface',
        text: 'Diversas interfaces tiveram melhoria visual.',
      },
      {
        type: 'UPDATE',
        label: 'Importação com confirmação',
        text: 'Veja quantos registros serão substituídos e exporte seus dados atuais antes de confirmar.',
      },
      {
        type: 'UPDATE',
        label: 'Card Creator/Editor',
        text: 'O card creator/editor compartilham de um só menu e agora possuem opção para jogos em acesso antecipado, dlcs e demos. Foi adicionado também status de jogo e alteração de data.',
      },
      {
        type: 'FEATURE',
        label: 'Recuperação de dados locais',
        text: 'Se o Gamecards encontrar dados inválidos, você pode baixar o conteúdo original e restaurar a parte afetada.',
      },
      {
        type: 'FEATURE',
        label: 'Menu de Presets',
        text: 'Novo menu de presets nas configurações, com troca de nome e criação de presets.',
      },
      {
        type: 'FEATURE',
        label: 'Estatísticas',
        text: 'Novo menu de estatísticas, que mostra seus jogos mais jogados, jogos por notas e status, horas totais e outros dados.',
      },
      {
        type: 'BUGFIX',
        label: 'Steam API',
        text: 'Consertado os erros de conexão ao pesquisar imagem usando a API da steam.',
      },
      {
        type: 'BUGFIX',
        label: 'Diversos',
        text: 'Muitos bugs corrigidos.',
      },
    ],
  },
  {
    id: '100',
    group: 'RELEASE',
    version: '1.0.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'MOBILE:',
        text: 'Menu hamburguer para configs/guia.',
      },
      {
        type: 'FEATURE',
        label: 'PRESETS:',
        text: 'É possivel fazer download, upload e deletar seus presets',
      },
      {
        type: 'UPDATE',
        label: 'CONFIGS:',
        text: 'Alterado opções na seção dados; Patch Notes agora é a ultima opção em outros.',
      },
      {
        type: 'UPDATE',
        label: 'HEADER:',
        text: 'Adicionado contador de jogos.',
      },
    ],
  },
  {
    id: 'b430',
    group: 'BETA',
    version: '4.3.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'CARDS POR PÁGINAS:',
        text: 'É possivel escolher a quantidade de cards por página no menu de configurações',
      },
      {
        type: 'FEATURE',
        label: 'PRESETS:',
        text: 'É possivel salvar/carregar presets de cores no criador e editor de cards! (salvos localmente).',
      },
      {
        type: 'BUGFIX',
        text: 'Agora os cards aparecem na ordem que foram adicionados.',
      },
    ],
  },
  {
    id: 'b420',
    group: 'BETA',
    version: '4.2.0',
    changes: [
      {
        type: 'UPDATE',
        label: 'OTIMIZAÇÃO:',
        text: 'Os cards agoram aparecem em até no máximo 6 por página (e os não visiveis são excluidos do html).',
      },
      {
        type: 'UPDATE',
        label: 'GUIA:',
        text: 'Guia simplificado e adicionado gif de demonstração.',
      },
    ],
  },
  {
    id: 'b410',
    group: 'BETA',
    version: '4.1.0',
    changes: [
      {
        type: 'UPDATE',
        label: 'STEAM IMAGES:',
        text: 'Você pode escolher uma imagem da steam através do botão steam.',
      },
    ],
  },
  {
    id: 'b402',
    group: 'BETA',
    version: '4.0.2',
    changes: [
      {
        type: 'BUGFIX',
        label: 'UPLOAD:',
        text: 'Corrigido botão de upload.',
      },
      {
        type: 'BUGFIX',
        label: 'REMOVER:',
        text: 'Alterado remoção de cards de title para uid (estava deletando cards com titulos iguais).',
      },
    ],
  },
  {
    id: 'b401',
    group: 'BETA',
    version: '4.0.1',
    changes: [
      {
        type: 'UPDATE',
        label: 'PATCH NOTES:',
        text: 'Movido para configurações.',
      },
      {
        type: 'UPDATE',
        label: 'RODAPÉ:',
        text: 'Adicionado botão de linkedin e github.',
      },
      {
        type: 'BUGFIX',
        label: 'CRIADOR:',
        text: 'Corrigido comparação de conquistas maximas com alcançadas.',
      },
    ],
  },
  {
    id: 'b400',
    group: 'BETA',
    version: '4.0.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'SELETOR DE CORES:',
        text: 'Novo seletor de cores para os gamecards.',
      },
      {
        type: 'FEATURE',
        label: 'CONFIGS:',
        text: 'Botão de configurações adicionado a toolbar (download e upload agora ficam aqui).',
      },
      {
        type: 'FEATURE',
        label: 'FILTROS:',
        text: 'Adicionado filtro de ano e nota.',
      },
    ],
  },
  {
    id: 'b301',
    group: 'BETA',
    version: '3.0.1',
    changes: [
      {
        type: 'BUGFIX',
        label: 'CRIADOR:',
        text: 'Cursor não alterando ao entrar no modo criador.',
      },
      {
        type: 'BUGFIX',
        label: 'GAMECARDS:',
        text: 'Bordas brancas nas notas S e SS.',
      },
    ],
  },
  {
    id: 'b300',
    group: 'BETA',
    version: '3.0.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'VERSO:',
        text: 'Agora os cartões tem um verso, onde fica seu id unico, a data de criação e uma descrição personalizada! Basta clicar num cartão para virar.',
      },
      {
        type: 'UPDATE',
        label: 'GAMECARDS:',
        text: 'Novo design frontal dos gamecards.',
      },
    ],
  },
  {
    id: 'b240',
    group: 'BETA',
    version: '2.4.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'IMAGEM DO CARD:',
        text: 'Agora você pode personalizar o estilo da imagem no container e sua posição (quando aplicável no estilo).',
      },
      {
        type: 'UPDATE',
        label: 'CRIADOR:',
        text: 'Agora é fechado ao criar um novo gamecard.',
      },
      {
        type: 'UPDATE',
        label: 'GAMECARDS:',
        text: 'Removido fundo e adicionado stroke ao ano.',
      },
    ],
  },
  {
    id: 'b230',
    group: 'BETA',
    version: '2.3.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'FUNDO PERSONALIZADO:',
        text: 'Agora você pode personalizar a cor de fundo dos seus gamecards! (compativel com gamecards criados anteriormente).',
      },
      {
        type: 'UPDATE',
        label: 'GUIA:',
        text: 'Só aparece forçadamente uma única vez na sua tela.',
      },
    ],
  },
  {
    id: 'b221',
    group: 'BETA',
    version: '2.2.1',
    changes: [
      {
        type: 'UPDATE',
        label: 'TOOLBAR:',
        text: 'Novas cores do modo selecionado (apagar/editar).',
      },
      {
        type: 'BUGFIX',
        label: 'EDITOR:',
        text: 'Cursor de lápis posicionado incorretamente.',
      },
    ],
  },
  {
    id: 'b220',
    group: 'BETA',
    version: '2.2.0',
    changes: [
      {
        type: 'UPDATE',
        label: 'Notas:',
        text: 'Novas cores de notas, nota F removida.',
      },
      {
        type: 'UPDATE',
        label: 'Gamecards:',
        text: 'Nova cor dourada e brilho de fundo.',
      },
    ],
  },
  {
    id: 'b201',
    group: 'BETA',
    version: '2.0.1',
    changes: [
      {
        type: 'UPDATE',
        label: 'EDITOR:',
        text: 'Você pode colocar uma casa decimal nas horas de jogo ex: 10,1h.',
      },
      {
        type: 'BUGFIX',
        label: 'CRIADOR:',
        text: 'Conquistas alcançadas não podem mais ser nulas. Imagem do placeholder não desaparece mais.',
      },
      {
        type: 'BUGFIX',
        label: 'EDITOR:',
        text: 'não permite conquistas alcançadas maiores que o máximo.',
      },
      {
        type: 'BUGFIX',
        label: 'UPLOAD:',
        text: 'gerando cartões duplicados.',
      },
    ],
  },
  {
    id: 'b200',
    group: 'BETA',
    version: '2.0.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'Editor:',
        text: 'seus cards agora podem ser editados.',
      },
      {
        type: 'UPDATE',
        text: 'Preview de cards agora atualiza conforme você digita',
      },
    ],
  },
  {
    id: 'b120',
    group: 'BETA',
    version: '1.2.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'Save Local:',
        text: 'seus cards agora são salvos automaticamente no seu navegador.',
      },
      {
        type: 'UPDATE',
        text: 'Toolbar modificada para um visual minimalista (mobile será alterado no futuro).',
      },
    ],
  },
  {
    id: 'b110',
    group: 'BETA',
    version: '1.1.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'Lixeira:',
        text: 'removedor de cards.',
      },
      {
        type: 'BUGFIX',
        text: 'Erro ao tentar criar um card novo após importar db.',
      },
    ],
  },
  {
    id: 'b100',
    group: 'BETA',
    version: '1.0.0',
    changes: [
      {
        type: 'FEATURE',
        label: 'Criador de Cards:',
        text: 'versão inicial do criador de cards.',
      },
      {
        type: 'FEATURE',
        label: 'Download/Upload:',
        text: 'sistema para salvamento e carregamento dos cards criados, usando um arquivo json.',
      },
      {
        type: 'FEATURE',
        label: 'Patch Notes:',
        text: 'melhoria do botão github para um botão de patch notes.',
      },
      {
        type: 'UPDATE',
        label: 'Filtros:',
        text: 'desativado para melhorias.',
      },
      {
        type: 'BUGFIX',
        text: 'Diversos bugfixes.',
      },
    ],
  },
]
