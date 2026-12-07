SGE - VERSAO PWA (APLICACAO INSTALAVEL)
=======================================

FICHEIROS
- index.html, style.css, script.js: aplicação original com integração PWA.
- manifest.json: nome, cores, modo de janela e ícones.
- service-worker.js: cache dos ficheiros principais para abrir a interface offline.
- icons/: ícones da aplicação.

TESTAR NO COMPUTADOR
1. Instale Python 3, se ainda não estiver instalado.
2. Abra o terminal/prompt na pasta SGE-PWA.
3. Execute: python -m http.server 8000
4. No mesmo computador, abra: http://localhost:8000
5. No Chrome ou Edge, procure a opção Instalar aplicação na barra de endereço/menu.

TESTAR NA REDE LOCAL
- O endereço localhost só funciona no próprio computador.
- Para abrir noutros aparelhos, o servidor deve estar acessível na rede e servido por HTTPS.
- Para um teste local simples, pode usar um endereço HTTPS de desenvolvimento (por exemplo, um túnel HTTPS) ou configurar HTTPS no servidor.
- Não basta enviar os ficheiros para outro telefone nem abrir index.html com file://.

PUBLICAR NA INTERNET
1. Publique toda esta pasta num alojamento que forneça HTTPS.
2. Mantenha a estrutura dos ficheiros e pastas.
3. Abra o endereço HTTPS no navegador compatível.
4. Escolha Instalar aplicação / Adicionar ao ecrã inicial.

IMPORTANTE SOBRE OS DADOS E SEGURANÇA
Esta atualização torna a interface instalável e coloca os ficheiros principais em cache. Não cria um servidor de dados nem sincroniza escolas/aparelhos.
O script original guarda os registos em localStorage, separado por navegador e dispositivo. Os dados inseridos offline não são enviados automaticamente para outros aparelhos.
O login de administrador é demonstrativo e está definido no JavaScript (admin / Sge@2026). O código de acesso do aluno também é validado localmente. Não use dados reais ou sensíveis antes de implementar backend, autenticação segura, base de dados central, HTTPS e cópias de segurança.

NOTA OFFLINE
O Service Worker disponibiliza a estrutura da aplicação em cache. O Google Fonts é externo e pode não carregar sem Internet. A primeira abertura deve ser feita com ligação para o navegador guardar os ficheiros em cache.
