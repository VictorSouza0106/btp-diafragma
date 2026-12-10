# Spec Delta

## Purpose

Permitir que cada tarefa tenha um período planejado editável, sem exigir datas das tarefas atuais ou futuras e sem alterar seu andamento no Kanban.

## ADDED Requirements

### Requirement: Datas planejadas opcionais e editáveis
O sistema SHALL permitir informar, alterar e limpar separadamente o início e o fim planejados de uma tarefa do quadro ativo. A ausência de qualquer data SHALL ser aceita e não SHALL alterar título, coluna ou identidade da tarefa.

#### Scenario: Criar tarefa sem datas
- **WHEN** a pessoa cria uma tarefa sem informar datas planejadas
- **THEN** a tarefa aparece na coluna escolhida e permanece sem início e fim planejados

#### Scenario: Definir e alterar período
- **GIVEN** uma tarefa existente no quadro ativo
- **WHEN** a pessoa salva um início e um fim válidos, ou altera uma das datas válidas
- **THEN** o período salvo fica disponível após recarregar a aplicação, sem mudar a coluna da tarefa

#### Scenario: Limpar uma data
- **GIVEN** uma tarefa com início e fim planejados
- **WHEN** a pessoa limpa uma das datas e salva
- **THEN** a data limpa fica ausente e a outra data continua salva

### Requirement: Mesmo editor de datas nas duas visualizações
O sistema SHALL permitir abrir a mesma edição explícita de início e fim planejados a partir da tarefa no Kanban ou no Gantt. O editor SHALL mostrar título, coluna e as datas atuais, e SHALL oferecer salvar e cancelar sem depender de arrastar cartões ou barras.

#### Scenario: Editar pelo Kanban
- **WHEN** a pessoa abre a edição de uma tarefa no Kanban
- **THEN** vê título, coluna, início e fim atuais e pode salvar alterações válidas

#### Scenario: Editar pelo Gantt
- **WHEN** a pessoa abre a edição de uma tarefa no Gantt, inclusive na seção sem período
- **THEN** vê os mesmos campos e regras de salvamento do Kanban

#### Scenario: Cancelar edição
- **WHEN** a pessoa altera as datas no editor e escolhe cancelar
- **THEN** nenhuma dessas alterações é salva

### Requirement: Validação do período planejado
O sistema MUST aceitar somente datas civis reais no formato `YYYY-MM-DD` e MUST rejeitar um período completo cujo fim anteceda o início. Uma edição inválida MUST informar o motivo e MUST preservar os dados anteriormente salvos da tarefa.

#### Scenario: Dia inexistente
- **WHEN** a pessoa tenta salvar `2026-02-30` como início ou fim
- **THEN** a edição é recusada, o erro da data é informado e o período salvo antes da tentativa permanece igual

#### Scenario: Fim anterior ao início
- **WHEN** a pessoa tenta salvar início `2026-12-10` e fim `2026-12-09`
- **THEN** a edição é recusada, a ordem inválida é informada junto ao campo, os valores digitados ficam disponíveis para correção e o período salvo antes da tentativa permanece igual

#### Scenario: Mesmo dia
- **WHEN** a pessoa salva o mesmo dia válido como início e fim
- **THEN** o período é aceito como um dia planejado

### Requirement: Compatibilidade de tarefas já armazenadas
O sistema SHALL continuar carregando tarefas sem campos de datas dos formatos locais já suportados. Ele MUST preservar essas tarefas, seus quadros e suas colunas sem atribuir datas automaticamente; campos de datas inválidos em dados armazenados MUST NOT excluir a tarefa nem gerar uma barra temporal.

#### Scenario: Tarefa do armazenamento atual sem datas
- **WHEN** a aplicação carrega uma tarefa já salva sem campos de início e fim
- **THEN** a tarefa permanece na mesma coluna e é tratada como sem período planejado

#### Scenario: Tarefa de formato legado
- **WHEN** a aplicação carrega uma tarefa das versões locais anteriores já suportadas
- **THEN** ela mantém a migração atual de quadro e coluna e fica sem datas planejadas

#### Scenario: Dados de datas persistidos inválidos
- **WHEN** uma tarefa armazenada tem data inexistente, formato incorreto ou fim anterior ao início
- **THEN** a tarefa continua acessível para correção e não recebe barra temporal até que o período seja válido

### Requirement: Falha ao persistir a edição
Se o armazenamento local não aceitar a gravação das datas, o sistema MUST informar que a edição não ficará disponível após recarregar a aplicação e MUST NOT apresentar confirmação de salvamento permanente.

#### Scenario: Armazenamento indisponível
- **WHEN** a pessoa salva datas válidas e o navegador recusa a gravação local
- **THEN** a aplicação informa a falha de persistência e não afirma que as datas foram salvas de forma permanente
