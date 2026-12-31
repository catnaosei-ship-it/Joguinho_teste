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


## Atualização visual e de uso — Etapa 1.1

- Identidade visual ajustada para preto, cinza e verde acinzentado; vermelho reservado aos rituais de Sangue e estados críticos.
- PV, PE e SAN agora recebem indicação visual conforme o nível atual; os botões Máx. e Zerar foram separados.
- Perícias treinadas recebem destaque verde.
- Painel de rolagem de perícia pode ser fechado no celular.
- Ataque e dano possuem áreas e botões de limpeza independentes, mantendo os últimos resultados ao navegar pela ficha.
- Foto do personagem pode ser adicionada na ficha (imagem de até 4 MB, armazenada localmente junto à ficha).
- Itens carregados aparecem antes do catálogo de equipamentos.
- A lista de NEX mostra apenas marcos até o NEX atual.

**Importante:** esta versão continua sendo local, sem login, sincronização em nuvem ou permissões de mestre/jogador. Os estados de combate/loucura com contadores e transferência de controle ainda precisam de uma etapa própria de implementação e testes antes de serem usados em mesa.


## Etapa 1.2
- Correções de ações de recursos, treino removível e painel de rolagem fechável.
- Ataque e dano permanecem em resultados independentes e podem ser limpos separadamente.
- Progressão exibe somente marcos já alcançados.
- Poderes registrados aparecem antes do catálogo.
- Botão de estado de luta com contador persistente de três quedas; encerrar a luta reinicia o contador.
