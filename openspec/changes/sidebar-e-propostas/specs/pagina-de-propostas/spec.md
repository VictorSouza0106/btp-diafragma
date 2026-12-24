# Spec Delta

## Purpose

Oferecer um destino inicial para a área Propostas, comunicando claramente que ainda não há conteúdo sem sugerir funcionalidades que não existem.

## ADDED Requirements

### Requirement: Página Propostas vazia
A rota `/propostas` SHALL mostrar o título “Propostas” e um estado vazio claro. Esta entrega MUST NOT oferecer CRUD, formulário, modelo ou persistência de propostas.

#### Scenario: Visitar Propostas
- **WHEN** a pessoa abre `/propostas`
- **THEN** vê o título e uma mensagem de estado vazio, sem controles para criar, editar ou remover propostas
