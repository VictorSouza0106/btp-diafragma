# Spec Delta

## Purpose

Permitir navegação clara e acessível entre as áreas do Diafragma, mantendo um cabeçalho e uma barra lateral consistentes em diferentes tamanhos de tela.

## ADDED Requirements

### Requirement: Rotas do produto
O sistema SHALL mostrar o quadro Kanban/Gantt no destino “Kanban” (`/`) e a página Propostas no destino “Propostas” (`/propostas`) dentro do mesmo shell. Ambas as rotas MUST funcionar por link, entrada direta de URL e recarga.

#### Scenario: Abrir rota diretamente
- **WHEN** a pessoa acessa `/propostas` diretamente ou recarrega essa URL
- **THEN** vê o shell e a página Propostas, com Propostas marcada como rota ativa

#### Scenario: Voltar ao Kanban
- **WHEN** a pessoa escolhe Kanban na navegação
- **THEN** a URL passa a `/` e o quadro aparece dentro do shell

### Requirement: Indicação da rota ativa
A navegação SHALL destacar visualmente a rota atual e expor seu estado de página ativa semanticamente. Seus destinos SHALL ter nomes acessíveis, foco visível e funcionar por teclado.

#### Scenario: Navegação por teclado
- **WHEN** a pessoa usa Tab e Enter para escolher Propostas
- **THEN** a rota abre e o destino Propostas é anunciado como página atual

### Requirement: Sidebar de desktop
Acima de 720 px, a sidebar SHALL iniciar expandida com 248 px e permitir recolhimento a 75 px. A escolha SHALL persistir entre recargas; a sidebar recolhida SHALL manter destinos e controle de expansão identificáveis.

#### Scenario: Preferência persistida
- **WHEN** a pessoa recolhe a sidebar e recarrega em largura desktop
- **THEN** a sidebar aparece com 75 px e a navegação continua utilizável

### Requirement: Navegação móvel
Até 720 px, a sidebar SHALL funcionar como sobreposição inicialmente fechada. SHALL fechar ao escolher destino, clicar fora ou pressionar Escape, sem bloquear o conteúdo depois de fechada.

#### Scenario: Fechar por Escape
- **GIVEN** a sidebar móvel está aberta
- **WHEN** a pessoa pressiona Escape
- **THEN** a sobreposição fecha e o foco retorna ao controle que a abriu

#### Scenario: Escolher destino
- **GIVEN** a sidebar móvel está aberta
- **WHEN** a pessoa escolhe Propostas ou Kanban
- **THEN** a rota selecionada aparece e a sobreposição fecha

### Requirement: Continuidade do quadro e do tema
Navegar para Propostas e voltar SHALL preservar as tarefas do quadro e a preferência de tema. O retorno ao quadro SHALL preservar o quadro ativo e a vista Kanban/Gantt escolhida durante a sessão.

#### Scenario: Retorno ao Gantt
- **GIVEN** a pessoa escolheu outro quadro e a vista Gantt
- **WHEN** abre Propostas e retorna ao quadro na mesma sessão
- **THEN** encontra o mesmo quadro e a vista Gantt, sem duplicar tarefas
