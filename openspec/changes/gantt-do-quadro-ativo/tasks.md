# Tasks

## 1. Datas e persistência das tarefas

- [ ] 1.1 Acrescentar início e fim opcionais ao contrato de tarefa e um validador de datas civis `YYYY-MM-DD`; verificar por testes dias inexistentes, ano bissexto, data parcial e fim igual/anterior ao início.
- [ ] 1.2 Criar a edição atômica das datas de uma tarefa do quadro ativo, com resultado de erro para a interface; verificar por testes que salvar, alterar, limpar e rejeitar intervalo inválido preservam título, coluna e dados anteriores.
- [ ] 1.3 Adaptar leitura e gravação local sem mudar as chaves atuais nem atribuir datas retroativas; verificar por testes a recarga de `boards.v2`, `boards.v1`, `tasks.v1` e uma tarefa com datas persistidas inválidas, mantendo todas as tarefas e colunas.
- [ ] 1.4 Expor ao fluxo de edição a falha de escrita no armazenamento, sem confirmação permanente; verificar por teste com escrita recusada que a pessoa recebe aviso e o app continua utilizável na sessão.

## 2. Edição e alternância de visualizações

- [ ] 2.1 Aplicar a direção de interface de `diafragma-gantt-direcao.md` ao controle Kanban/Gantt na barra do quadro; verificar por teste de interface que trocar de vista não altera tarefas e que trocar de quadro mantém a vista selecionada.
- [ ] 2.2 Criar um editor de tarefa acessível pelo cartão Kanban e pelo Gantt, com título, coluna, dois campos rotulados, Salvar e Cancelar; verificar por teste de interface que ambas as entradas abrem o mesmo fluxo e cancelar não grava.
- [ ] 2.3 Mostrar erros de data junto aos campos e manter o texto digitado após erro; verificar por teste de interface dia inexistente, fim anterior ao início e correção seguida de salvamento.

## 3. Projeção e apresentação do Gantt

- [ ] 3.1 Derivar do quadro ativo as tarefas com período válido e as tarefas da seção “Sem datas”, ordenando as primeiras por início e usando ordem estável no empate; verificar por testes contagem 1:1, colunas personalizadas, Concluído, quadro alternado e data parcial.
- [ ] 3.2 Renderizar a linha do tempo com início e fim inclusivos, dias identificáveis e navegação que alcance períodos distantes; verificar por testes barra de um dia, três dias, virada de mês e período fora do trecho inicial.
- [ ] 3.3 Renderizar a seção “Sem datas” com título, coluna real, data existente e ação de edição; verificar por testes que uma tarefa antiga ou parcial aparece ali e migra para a linha do tempo após completar o período.
- [ ] 3.4 Cobrir os estados de quadro vazio e todas as tarefas sem período; verificar por teste que há caminho para criar tarefa e que não domina uma grade temporal vazia.
- [ ] 3.5 Ajustar navegação por teclado, nomes acessíveis, foco, temas e tela estreita conforme a direção de interface; verificar manualmente a 1440 px e 375 px em temas claro/escuro, incluindo título longo, rolagem horizontal e edição sem arrastar.

## 4. Verificação integrada

- [ ] 4.1 Executar `npm test` e `npm run build`; verificar saída sem falhas e conferir que a contagem do quadro equivale à soma de linhas planejadas e “Sem datas” após trocar de quadro e recarregar.

## Workflow follow-up

- Confirmar a origem Git do diretório antes de integração ou PR.
- Arquivar esta mudança OpenSpec somente após implementação e revisão aprovadas pelo coordenador.
