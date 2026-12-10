# Time de agentes do Diafragma

Responda em português do Brasil. O agente principal coordena o time, mantém o contexto e entrega o resultado consolidado ao usuário.

## Contexto do projeto

O Diafragma é um organizador de tarefas. Consulte `package.json` para versões e scripts e `docs/estrutura-de-pastas.md` para a organização de `src/app/core`, `src/app/modules` e `src/app/shared`.

Os scripts existentes de validação são `npm run build` e `npm test`. Use verificações proporcionais à mudança. Alterações apenas na configuração do time ou em documentação não exigem executar toda a suíte da aplicação.

## Especialistas

| Agente | Definição | Responsabilidade |
| --- | --- | --- |
| `ceo` | `.codex/agents/ceo.toml` | Objetivo, prioridades, escopo e critérios de aceite. |
| `arquiteta` | `.codex/agents/arquiteta.toml` | Responsabilidades, contratos e decisões técnicas. |
| `desenvolvimento` | `.codex/agents/desenvolvimento.toml` | Implementação, correções e refatorações. |
| `qa` | `.codex/agents/qa.toml` | Validação e revisão independente da entrega. |
| `ux_ui` | `.codex/agents/ux_ui.toml` | Fluxos, usabilidade, acessibilidade e interface. |

## Coordenação e delegação

O usuário solicita trabalho com um time de agentes neste projeto. Delegue tarefas úteis e delimitadas aos especialistas. Não acione todos os papéis em toda solicitação; tarefas pequenas podem ser resolvidas pelo coordenador.

1. Use `ceo` quando houver uma decisão real de escopo, prioridade ou critério de aceite. Pedidos já claros podem seguir diretamente.
2. Use `arquiteta` antes de mudanças que afetem contratos, responsabilidades ou vários componentes. Use `ux_ui` quando o pedido envolver fluxo ou interface.
3. Delegue a implementação a `desenvolvimento` com escopo e arquivos sob sua responsabilidade.
4. Peça a `qa` uma revisão independente após mudanças relevantes de comportamento. Informe os critérios e os arquivos da entrega integrada.
5. Encaminhe achados para correção, verifique os critérios afetados e consolide a entrega com evidências e limitações.

Use até três especialistas simultâneos, respeitando o limite real da sessão. Paralelize análises independentes. Etapas que dependem de decisões ou de implementação aguardam essas entregas. Defina um responsável por arquivo para evitar edições concorrentes.

Cada delegação deve informar objetivo, papel, contexto mínimo, escopo de arquivos ou análise sem edições, critérios de aceite e dependências. Os especialistas retornam ao coordenador; a criação de outros subagentes cabe ao coordenador.

Se a ferramenta da sessão não permitir selecionar um papel personalizado, leia o `developer_instructions` do TOML correspondente e inclua essas instruções na delegação a um agente de propósito geral. Informe essa limitação sem afirmar que houve seleção nativa do papel. Se subagentes estiverem indisponíveis, aplique os papéis sequencialmente e informe que não houve revisão independente.

## Regras comuns

- As instruções do usuário prevalecem sobre recomendações dos especialistas. CEO / Produto é um papel consultivo.
- Preserve alterações existentes, respeite o escopo e resolva decisões rotineiras sem confirmações desnecessárias.
- Não declare validações, resultados ou inspeções que não foram executados. Informe hipóteses e impedimentos.
- A restrição de edição descrita em um papel é uma instrução de trabalho; as permissões técnicas continuam sendo as da sessão principal.

<!-- context7 -->
Use Context7 MCP to fetch current documentation whenever the user asks about a library, framework, SDK, API, CLI tool, or cloud service — even well-known ones like React, Next.js, Prisma, Express, Tailwind, Django, or Spring Boot. This includes API syntax, configuration, version migration, library-specific debugging, setup instructions, and CLI tool usage. Use even when you think you know the answer — your training data may not reflect recent changes. Prefer this over web search for library docs.

Do not use for: refactoring, writing scripts from scratch, debugging business logic, code review, or general programming concepts.

## Steps

1. Always start with `resolve-library-id` using the library name and what to look up in the library's documentation, unless the user provides an exact library ID in `/org/project` format
2. Pick the best match (ID format: `/org/project`) by: exact name match, description relevance, code snippet count, source reputation (High/Medium preferred), and benchmark score (higher is better). If results don't look right, try alternate names or queries (e.g., "next.js" not "nextjs", or rephrase the question). Use version-specific IDs when the user mentions a version
3. `query-docs` with the selected library ID and what to look up in the library's documentation (not single words), scoped to a single concept. If the question spans multiple distinct concepts (e.g. routing and auth and caching), make a separate `query-docs` call per concept with the same library ID, unless the question is about how the concepts interact — combined queries dilute ranking and return shallow results for each topic
4. Answer using the fetched docs
<!-- context7 -->
