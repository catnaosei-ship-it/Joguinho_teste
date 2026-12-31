# Ordo Realitas — Etapa 1 (base de desenvolvimento)

Este pacote é uma preparação técnica baseada no arquivo `Ordo v1.18` enviado pelo usuário.

## O que foi feito
- O HTML original foi preservado em `index.html`.
- O CSS inline foi extraído para `styles.css`.
- O JavaScript inline foi extraído para `app.js`.
- Foi criado `central-theme.css` com a paleta e tipografia da Central dos Jogadores.
- As regras e o comportamento existentes foram mantidos nesta etapa; o salvamento ainda é local.

## O que ainda NÃO está conectado
- Banco de dados na nuvem.
- Autenticação individual dos jogadores.
- Convites e permissões de mestre.
- Sincronização entre dispositivos.
- Políticas de segurança do banco.

## Próxima etapa técnica
1. Criar o projeto de backend sob a conta do proprietário.
2. Criar tabelas para perfis, campanhas, membros e fichas.
3. Habilitar Row Level Security (RLS) e testar políticas.
4. Implementar o fluxo de convite e autenticação.
5. Migrar `localStorage` para armazenamento remoto com importação/exportação de backup.

## Segurança
Não coloque chaves secretas do backend neste repositório. Apenas uma chave publicável pode ficar no frontend, e somente com RLS corretamente configurado. Nunca publique `service_role` ou chaves secretas.
