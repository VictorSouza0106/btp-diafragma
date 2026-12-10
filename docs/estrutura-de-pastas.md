# Estrutura de pastas

O código da aplicação fica em `src/app`. As pastas principais separam a infraestrutura essencial, as funcionalidades do produto e os recursos reutilizáveis.

| Pasta      | Responsabilidade                                                                                                                                     | Exemplos                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `core/`    | Itens comuns e essenciais para o funcionamento do site.                                                                                              | Autenticação, interceptors e serviços de inicialização.        |
| `modules/` | Funcionalidades grandes do Diafragma, organizadas em módulos próprios. Cada módulo reúne seus componentes, serviços e stores conforme a necessidade. | Kanban e, futuramente, Gantt.                                  |
| `shared/`  | Recursos reutilizáveis por diferentes módulos, sem regras específicas de uma funcionalidade.                                                         | Serviços de formatação e componentes globais, como calendário. |

## Organização atual

O Kanban já está em `modules/`. As pastas `core/` e `shared/` estão reservadas para os recursos descritos acima.

```text
src/app/
├── core/
├── modules/
│   └── kanban/
│       ├── components/
│       │   ├── kanban-board/
│       │   └── kanban-column/
│       └── stores/
│           ├── kanban.store.ts
│           └── kanban-drag.store.ts
└── shared/
```

Ao criar um arquivo, mantenha no módulo o que pertence apenas àquela funcionalidade. Mova para `shared` quando for útil em mais de um módulo; use `core` para o que sustenta a aplicação como um todo.
