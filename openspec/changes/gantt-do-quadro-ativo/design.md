# Design

## Context

Ver `proposal.md` para a motivação e as duas specs para o contrato. O app Angular 21 renderiza um único `KanbanBoardComponent`; `KanbanStore` mantém quadros, colunas e tarefas em um sinal e grava no `localStorage` sob `diafragma.kanban.boards.v2`. A leitura ainda aceita `diafragma.kanban.boards.v1` e `diafragma.kanban.tasks.v1`. Não há servidor, API nem campos de datas. A criação de tarefa ocorre pelo formulário de cada coluna.

## Goals / Non-Goals

**Goals:**

- Uma fonte de verdade para Kanban e Gantt, com filtro pelo quadro ativo.
- Datas civis opcionais, validadas na entrada e tratadas com tolerância ao ler dados anteriores ou defeituosos.
- Uma linha do tempo que inclua o dia final e mantenha alcançáveis períodos fora do trecho inicial visível.

**Non-Goals:**

- Sincronização remota, dependências entre tarefas, cálculo automático de datas ou alteração de coluna por arrasto no Gantt.

## Decisions

### Mesmo estado de tarefas, duas projeções

Manter as tarefas no `KanbanStore` e derivar do quadro ativo os itens com período válido e os itens sem período completo. A visualização escolhida pertence à interface; não se cria outra cópia persistida de tarefas. Isso evita divergência ao trocar quadro, mover tarefa ou editar datas. Alternativa considerada: estado independente para Gantt; rejeitada pela necessidade de sincronização e migração adicionais.

A escolha Kanban/Gantt permanece ao selecionar outro quadro durante a sessão. As linhas com período são ordenadas por início crescente, usando a ordem das tarefas no estado como desempate estável.

### Campos opcionais no formato local atual

Acrescentar `startDate` e `endDate` opcionais, em `YYYY-MM-DD`, ao registro de tarefa no formato `boards.v2`. Manter as três chaves de leitura já suportadas e o mesmo identificador da chave de gravação. Registros sem os campos continuam válidos e não recebem a data de hoje. Um comando de edição altera apenas a tarefa identificada no quadro ativo, valida a proposta inteira antes de gravar e devolve êxito ou erro para a interface. Alternativa considerada: introduzir `boards.v3` e migrar todos os dados; não há mudança incompatível que justifique duplicar o armazenamento.

Na leitura, preservar a tarefa mesmo quando os campos de datas estiverem malformados. Datas individualmente inválidas não participam da linha do tempo; um par invertido permanece sem barra e deve poder ser corrigido na edição. Evitar que a validação de data passe a reprovar o registro inteiro no filtro de tarefas existente. O fluxo de edição precisa distinguir a atualização em memória da gravação durável: se `localStorage` recusar a escrita, mostrar a falha e não confirmar persistência após recarga.

### Datas civis e fim inclusivo

Interpretar cada string como ano, mês e dia do calendário gregoriano, validar os componentes e comparar datas civis, sem conversão para horário local. O cálculo da largura da barra usa `fim - início + 1` dias: início e fim iguais ocupam um dia. Alternativa considerada: datas com horário ou fim exclusivo; gerariam deslocamentos por fuso ou exigiriam que a pessoa escolhesse o dia seguinte ao último dia planejado.

### Interface em módulos do produto

Adicionar a projeção Gantt no domínio de módulos da aplicação e um comando de alternância na barra do quadro ativo. Usar um único editor de tarefa aberto por ação explícita no cartão Kanban ou na linha do Gantt. O editor mostra título, coluna, início e fim, com Salvar e Cancelar; mantém entradas inválidas para correção local, sem gravá-las. Não editar datas ou status ao arrastar uma barra. Evitar biblioteca externa de Gantt nesta primeira versão: o produto precisa somente de barras de dias e da lista sem período. Alternativa considerada: componente de terceiros; aumenta peso e obrigações sem necessidade comprovada.

A direção visual está em `/home/crypt/OpenBot/Shared/Transfers/diafragma-gantt-direcao.md`: duas opções Kanban/Gantt visíveis também em tela estreita, escala inicial semanal com dias identificáveis, navegação temporal e ação Hoje, cabeçalho e títulos acompanhando a rolagem horizontal, seção “Sem datas” abaixo da linha do tempo, uso dos títulos reais das colunas e dos temas atuais. Barras terão ação por teclado, nome acessível com tarefa, coluna e período; a leitura não dependerá apenas de cor. Os estados vazio e só com tarefas sem datas devem evitar grade temporal inútil. A orientação é parte do desenho de interface que o desenvolvimento deve seguir e verificar.

## Risks / Trade-offs

- **Dados locais com datas malformadas** → manter a tarefa, não desenhar barra e oferecer correção; testar a leitura de dados anteriores e defeituosos.
- **Períodos longos ou distantes** → permitir navegação horizontal ou mecanismo equivalente sem ocultar a tarefa; validar um período fora da área inicial.
- **Armazenamento indisponível** → manter o funcionamento em memória durante a sessão, mas informar a falha de persistência da edição e evitar confirmação de salvamento permanente.
- **Sem metadados Git no diretório** → o coordenador confirma a origem antes de integração ou PR; isso não bloqueia a especificação.

## Migration Plan

1. Aceitar os campos opcionais na leitura de `boards.v2` sem eliminar tarefas antigas.
2. Preservar as migrações de `boards.v1` e `tasks.v1`, produzindo tarefas sem datas.
3. Gravar datas apenas após edição válida; não executar preenchimento retroativo.
4. Em reversão do código, os campos extras continuam no JSON local e são ignorados pela versão atual do app, que valida os campos antigos. Fazer cópia do armazenamento antes de uma reversão que precise preservar edições de datas.
