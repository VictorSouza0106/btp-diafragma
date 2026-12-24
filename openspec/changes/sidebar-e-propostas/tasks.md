# Tasks

## 1. Rotas e shell

- [ ] 1.1 Definir rotas `/` e `/propostas` e trocar a montagem direta por `RouterOutlet` no shell; verificar por teste de navegação as duas URLs e acesso direto.
- [ ] 1.2 Mover cabeçalho e seletor de tema para o shell sem alterar a chave de preferência; verificar por teste que o tema persiste nas duas rotas e após recarga.
- [ ] 1.3 Guardar a escolha Kanban/Gantt em estado de sessão fora do componente de rota; verificar por teste que quadro ativo, vista e tarefas permanecem após ir e voltar de Propostas.

## 2. Sidebar e acessibilidade

- [ ] 2.1 Implementar sidebar desktop de 248/75 px, expandida por padrão e com preferência persistida; verificar por testes larguras, recarga e nomes dos controles recolhidos.
- [ ] 2.2 Implementar overlay móvel até 720 px, fechado inicialmente e fechado por destino, clique fora e Escape; verificar por testes abertura, fechamento e ausência de foco em itens ocultos.
- [ ] 2.3 Rotular os destinos “Kanban” e “Propostas”, marcar o ativo visualmente e com `aria-current="page"`, usar links e foco visível; verificar por teste de teclado e árvore acessível as rotas `/` e `/propostas`.

## 3. Propostas e integração

- [ ] 3.1 Criar página Propostas com título e estado vazio, sem CRUD ou persistência; verificar por teste que a rota não mostra controles de propostas.
- [ ] 3.2 Verificar layout a 1440 px, 720 px e 375 px com tema claro/escuro, navegação direta e recarga de `/propostas`; registrar evidência de foco, overlay, larguras e continuidade Kanban/Gantt.
- [ ] 3.3 Executar `npm test` e `npm run build`; verificar saída sem falha e configuração de fallback para rota direta no destino de implantação.

## Workflow follow-up

- Arquivar a mudança somente após implementação e revisão coordenadas.
