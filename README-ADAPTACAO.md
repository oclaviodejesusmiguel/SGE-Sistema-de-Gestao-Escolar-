# SGE — pacote de preparação para hospedagem

Este pacote inclui a aplicação PWA existente, o módulo de identificação QR e um servidor Node.js para publicação de demonstração.

**Estado:** versão de demonstração/homologação. Ainda não é uma plataforma multi-escolas pronta para produção.

Consulte `HOSPEDAGEM.md` para os passos de publicação e as limitações importantes. Consulte `database/schema.sql` apenas como proposta inicial de estrutura PostgreSQL; não execute em produção sem revisão técnica.

Os registos permanecem no `localStorage` do navegador e o login é demonstrativo. Não utilize dados reais ou sensíveis até concluir autenticação de servidor, API, base de dados central, isolamento por escola e permissões.
