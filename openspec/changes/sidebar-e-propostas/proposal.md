# Proposal

## Why

O Diafragma mostra apenas o quadro e ainda não oferece navegação entre áreas. Uma estrutura comum permite abrir Propostas sem misturar essa área com Kanban e Gantt.

## What Changes

- Criar shell com cabeçalho e navegação lateral global com destinos “Kanban” (`/`) e “Propostas” (`/propostas`).
- Mostrar em Propostas somente título e estado vazio, sem ações de cadastro.
- Adaptar a navegação para desktop e celular, com preferência de sidebar no desktop.
- Preservar o quadro, suas vistas Kanban/Gantt e o seletor de tema ao navegar.

## Capabilities

### New Capabilities

- `navegacao-global`: rotas, shell, sidebar responsiva e estado ativo acessível.
- `pagina-de-propostas`: tela inicial vazia da área Propostas.

### Modified Capabilities

Nenhuma. `openspec/specs/` não contém specs publicadas; a mudança Gantt continua ativa no repositório e foi lida para evitar sobreposição.

## Impact

Afeta `src/app/app.*`, `app.routes.ts`, o componente do quadro e estilos do shell. `provideRouter(routes)` já existe. Não acrescenta modelo, armazenamento nem serviço de Propostas.
