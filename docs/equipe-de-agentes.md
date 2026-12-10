# Equipe de agentes do Diafragma

O agente principal recebe seu pedido, distribui tarefas e reúne os resultados. Os especialistas são iniciados conforme a necessidade da entrega.

## Onde fica a configuração

- `.codex/config.toml`: habilitação e limite de três subagentes simultâneos, além do coordenador.
- `.codex/agents/*.toml`: nome, descrição e instruções dos cinco especialistas.
- `AGENTS.md`: contexto do projeto, regras de coordenação e orientação sobre quando delegar.

Os papéis herdam o modelo, o raciocínio e as permissões da sessão principal. Não há dependências adicionais.

## Papéis

| Agente | Entrega principal |
| --- | --- |
| `ceo` | Briefing com objetivo, escopo, prioridade e critérios de aceite. |
| `arquiteta` | Decisões de estrutura, contratos e fluxo de dados. |
| `desenvolvimento` | Implementação e evidências das verificações realizadas. |
| `qa` | Revisão independente, falhas reproduzíveis e pontos sem verificação. |
| `ux_ui` | Orientações de interação, acessibilidade e critérios de interface. |

## Como usar

Em uma nova conversa do Codex aberta neste projeto, peça o trabalho normalmente. O `AGENTS.md` orienta a delegação. Você também pode indicar os papéis:

> Use ceo para definir o escopo e os critérios de aceite desta funcionalidade.

> Use arquiteta e ux_ui para planejar a mudança; depois desenvolvimento para implementar e qa para validar.

> Peça ao qa uma revisão desta entrega com passos de reprodução e evidências.

Não é necessário executar todos os agentes. Uma análise de QA pode usar somente `qa`, e uma tarefa simples pode ficar com o coordenador. Análises independentes podem ocorrer em paralelo; implementação e revisão da entrega seguem suas dependências.

Os arquivos definem papéis reutilizáveis. As instâncias iniciadas em uma conversa são as que executam cada tarefa. Caso a sessão não exponha seleção nativa de agentes personalizados, o coordenador pode transmitir as instruções do papel a um subagente de propósito geral e informar essa limitação.

## Manutenção

Edite o TOML do especialista para ajustar seu papel. Atualize o `AGENTS.md` quando mudar o fluxo de colaboração. Mantenha os critérios de aceite claros e atribua cada arquivo a um responsável durante trabalhos com edições.

Referência: [documentação oficial de subagentes do Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).
