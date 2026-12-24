# Design

## Context

`App` monta `KanbanBoardComponent` diretamente; `app.routes.ts` está vazio e `app.config.ts` já usa `provideRouter(routes)`. Cabeçalho e controle de tema estão dentro do quadro; a vista Kanban/Gantt é sinal local do componente. `KanbanStore` é serviço de raiz, portanto o quadro ativo e tarefas sobrevivem à troca de rota, mas o sinal da vista se perderia ao destruir o componente. Ver `proposal.md` e as specs desta mudança.

## Goals / Non-Goals

**Goals:** shell único, duas rotas, navegação responsiva acessível e continuidade da vista do quadro.

**Non-Goals:** lógica de Propostas, mudança de dados de tarefas ou nova arquitetura de persistência.

## Decisions

### Shell e rotas

Tornar `App` o shell com cabeçalho, sidebar, área principal e `RouterOutlet`. Definir rota vazia para o quadro, rotulada “Kanban” na navegação, e `propostas` para a tela vazia; usar `RouterLink` e `RouterLinkActive` com correspondência exata em `/` e `ariaCurrentWhenActive="page"`. O Angular recomenda outlet para trocar apenas a área de conteúdo e a diretiva ativa para classe e `aria-current`. Um fallback de rota desconhecida pode voltar a `/`, sem criar terceira página. Referências: https://angular.dev/guide/routing/show-routes-with-outlets e https://angular.dev/api/router/RouterLinkActive.

### Estado e responsabilidades

Mover cabeçalho e tema globais para o shell, preservando a chave local de tema atual. `KanbanStore` segue como fonte de tarefas e quadro ativo. Elevar a escolha Kanban/Gantt a um serviço de estado de sessão ou ao shell, injetado no quadro, para que navegação destrua e recrie o componente de rota sem perder a vista. Evitar `RouteReuseStrategy` apenas para essa preferência: reter todo o componente aumenta o risco de estado transitório obsoleto. Editores abertos devem ser encerrados de forma previsível ao sair da rota; dados já salvos permanecem. Alternativa: manter o quadro sempre montado e ocultá-lo; rejeitada por conteúdo e foco escondidos.

### Sidebar responsiva

No desktop (>720 px), largura expandida de 248 px e recolhida de 75 px, começando expandida na ausência de preferência. Guardar só essa preferência em armazenamento local; tratar leitura/gravação indisponível com padrão expandido durante a sessão. No móvel (<=720 px), usar estado separado de overlay inicialmente fechado; fechar por destino, clique fora e Escape. Ao fechar por Escape ou clique fora, devolver foco ao botão que abriu; ao navegar, mover foco ao título da página ou área principal. O overlay não deve deixar elementos ocultos na ordem de Tab.

### Identidade visual

Reaproveitar cores, tipografia e foco do produto; a rota Propostas mostra apenas título e mensagem vazia. O controle Kanban/Gantt fica no conteúdo do quadro, e o tema no cabeçalho global. A direção final de layout pode ajustar texto do vazio sem criar ações ou modelo.

## Risks / Trade-offs

- **Recriação do componente do quadro** → guardar vista em estado de sessão fora do componente e testar retorno ao Gantt.
- **Rota direta em hospedagem estática** → configurar fallback do servidor para `index.html` e testar recarga de `/propostas` no ambiente de destino.
- **Preferência local indisponível** → manter a sidebar funcional com padrão expandido, sem bloquear navegação.
- **Foco no overlay** → testar Tab, Escape e retorno do foco em desktop e móvel.

## Migration Plan

Não há migração de dados. Reorganizar o shell e registrar as rotas, mantendo o armazenamento atual do quadro e do tema. A implantação precisa servir `index.html` para rotas diretas.
