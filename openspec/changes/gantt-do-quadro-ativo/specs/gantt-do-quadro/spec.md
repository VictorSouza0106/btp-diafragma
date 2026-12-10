# Spec Delta

## Purpose

Mostrar o planejamento temporal das mesmas tarefas do Kanban do quadro ativo, mantendo visíveis e identificáveis também as tarefas que ainda não têm período completo.

## ADDED Requirements

### Requirement: Alternância entre Kanban e Gantt
O sistema SHALL oferecer Kanban e Gantt como visualizações do quadro ativo, preservando o Kanban e usando as mesmas tarefas e colunas em ambas. Trocar de visualização MUST NOT duplicar nem alterar tarefas.

#### Scenario: Abrir Gantt a partir do Kanban
- **GIVEN** um quadro ativo com tarefas em diferentes colunas
- **WHEN** a pessoa escolhe a visualização Gantt
- **THEN** ela vê as tarefas desse quadro sem perder as tarefas e a organização do Kanban

#### Scenario: Voltar ao Kanban
- **WHEN** a pessoa retorna do Gantt ao Kanban
- **THEN** o quadro mostra as mesmas tarefas nas colunas em que estavam

#### Scenario: Manter visualização ao trocar de quadro
- **GIVEN** a pessoa está na visualização Gantt
- **WHEN** seleciona outro quadro
- **THEN** continua no Gantt, agora com as tarefas do novo quadro

### Requirement: Escopo e sincronização do quadro ativo
O Gantt SHALL representar cada tarefa do quadro ativo uma vez, inclusive as de colunas personalizadas e concluídas, e MUST NOT exibir tarefas de outros quadros. Alterações nas datas ou na coluna de uma tarefa SHALL aparecer na próxima visualização sem cópia independente de dados.

#### Scenario: Coluna personalizada e concluída
- **GIVEN** o quadro ativo tem tarefas em uma coluna personalizada e em Concluído
- **WHEN** a pessoa abre o Gantt
- **THEN** cada uma dessas tarefas aparece uma vez com identificação da coluna atual

#### Scenario: Troca de quadro
- **GIVEN** dois quadros com tarefas distintas
- **WHEN** a pessoa seleciona o outro quadro enquanto usa o Gantt
- **THEN** a visualização passa a mostrar apenas as tarefas do quadro recém-selecionado

#### Scenario: Mudança de coluna
- **GIVEN** uma tarefa já visível no Gantt
- **WHEN** sua coluna muda no Kanban
- **THEN** o Gantt passa a identificar a nova coluna sem criar outra tarefa

### Requirement: Barra para período completo válido
Uma tarefa SHALL ter barra temporal somente quando tiver início e fim planejados válidos, com fim igual ou posterior ao início. As duas datas SHALL ser inclusivas como dias de calendário, sem deslocamento por fuso horário; o período inteiro MUST continuar alcançável na visualização.

#### Scenario: Período de vários dias
- **WHEN** uma tarefa tem início em `2026-12-10` e fim em `2026-12-12`
- **THEN** sua barra cobre os dias 10, 11 e 12 de dezembro de 2026

#### Scenario: Período de um dia
- **WHEN** uma tarefa tem início e fim em `2026-12-10`
- **THEN** sua barra ocupa um dia de calendário e a tarefa continua identificável

#### Scenario: Período distante
- **WHEN** uma tarefa válida está fora da área inicialmente visível da linha do tempo
- **THEN** a pessoa consegue alcançar todo o período sem que a tarefa desapareça

### Requirement: Ordem das linhas planejadas
O Gantt SHALL ordenar as tarefas com período válido por início planejado crescente e SHALL manter a ordem anterior do quadro entre tarefas que começam no mesmo dia.

#### Scenario: Inícios distintos e iguais
- **GIVEN** tarefas com inícios distintos e duas tarefas com o mesmo início
- **WHEN** a pessoa abre o Gantt
- **THEN** os inícios mais antigos aparecem primeiro e as duas tarefas empatadas mantêm sua ordem no quadro

### Requirement: Tarefas sem período completo
O Gantt SHALL mostrar em uma seção “Sem datas” cada tarefa sem ambas as datas válidas, inclusive tarefas antigas e tarefas com apenas uma data. Essa seção SHALL permitir identificar a tarefa, sua coluna e a data existente, e acessar a edição das datas.

#### Scenario: Tarefa antiga sem datas
- **WHEN** o quadro ativo contém uma tarefa criada antes da inclusão de datas
- **THEN** ela aparece na seção de tarefas sem período completo e não em uma barra

#### Scenario: Apenas uma data
- **WHEN** uma tarefa tem somente início ou somente fim válido
- **THEN** ela aparece na seção de tarefas sem período completo com a data existente, sem barra

#### Scenario: Completar ou limpar período
- **WHEN** a pessoa completa um período válido ou limpa uma das datas de uma tarefa
- **THEN** a tarefa passa para a barra ou para a seção sem período, respectivamente, sem duplicação

### Requirement: Informação e acesso às datas
O Gantt SHALL expor por texto o título da tarefa, a coluna atual e as datas planejadas quando existirem; a leitura dessas informações e o acesso à edição MUST NOT depender apenas de cor, posição da barra ou gesto de arrastar.

#### Scenario: Leitura sem interpretar a barra
- **WHEN** a pessoa consulta uma tarefa com período no Gantt
- **THEN** consegue ler seu título, coluna, início e fim planejados em texto e acessar a edição das datas

### Requirement: Estados sem barras
O Gantt SHALL indicar quando o quadro ativo não tem tarefas e oferecer um caminho para criar uma tarefa. Se todas as tarefas estiverem sem período completo, SHALL priorizar essa seção sem ocupar a tela com uma linha do tempo vazia.

#### Scenario: Quadro vazio
- **WHEN** a pessoa abre o Gantt de um quadro sem tarefas
- **THEN** vê o estado vazio e consegue seguir para criar uma tarefa

#### Scenario: Todas as tarefas sem período
- **WHEN** a pessoa abre o Gantt de um quadro cujas tarefas não têm período completo
- **THEN** vê todas na seção sem período sem uma grade temporal vazia como conteúdo principal
