# Proposal

## Why

O Kanban mostra o andamento das tarefas, mas não permite ver quando cada uma está planejada. Uma visualização temporal do mesmo quadro ajuda a acompanhar prazos sem perder as tarefas atuais.

## What Changes

- Acrescentar início e fim planejados, opcionais e editáveis, a cada tarefa.
- Acrescentar uma visualização Gantt do quadro ativo, acessível junto ao Kanban existente.
- Mostrar as tarefas sem período completo em uma seção separada, inclusive as tarefas já salvas.
- Validar datas e manter a compatibilidade com os dados já guardados neste navegador.

## Capabilities

### New Capabilities

- `datas-planejadas-de-tarefas`: edição, validação e persistência opcional do período planejado de cada tarefa.
- `gantt-do-quadro`: visualização temporal de todas as tarefas do quadro ativo e seção para tarefas sem período completo.

### Modified Capabilities

Nenhuma. Não havia specs existentes em `openspec/specs/`.

## Impact

O modelo e a leitura/gravação local de tarefas em `src/app/modules/kanban/stores/kanban.store.ts` ganharão datas opcionais. A interface atual de Kanban e uma nova interface Gantt usarão a mesma fonte de tarefas. Não há API remota nem dependência externa prevista. O diretório entregue não contém `.git`; a origem Git deve ser confirmada pelo coordenador antes de PR ou integração.
