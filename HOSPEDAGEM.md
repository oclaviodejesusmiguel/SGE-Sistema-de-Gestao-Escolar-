# SGE — instruções de hospedagem (versão de demonstração)

## O que esta versão contém
- Interface SGE/PWA e os módulos existentes no pacote.
- Identificação QR para alunos e professores.
- Emissão e impressão de cartões/crachás.
- Leitura com leitor QR físico USB que funcione como teclado (HID/keyboard wedge) e envie Enter.
- Consulta de identidade sem registar presenças.
- Servidor Node.js para servir a aplicação.
- Esquema SQL de referência para a futura base de dados multi-escolas.

## Atenção: ainda não é produção multi-escolas
Esta versão é adequada para publicar e testar a interface, não para operar uma escola com dados reais. Os registos continuam guardados no `localStorage` de cada navegador. O login é demonstrativo e não existe API de autenticação nem sincronização com PostgreSQL/Supabase. O SQL incluído é uma base de trabalho e não deve ser executado em produção sem revisão e integração. Não colocar dados pessoais reais de alunos ou funcionários.

## Publicação num serviço Node (ex.: Render)
1. Extrair todo o conteúdo do ZIP.
2. Enviar o conteúdo para a raiz do repositório GitHub (não enviar o ZIP dentro do repositório).
3. Criar um serviço Web Node ligado ao repositório.
4. Build command: `npm install`
5. Start command: `npm start`
6. O alojamento deve fornecer HTTPS e definir a variável `PORT` automaticamente.
7. Abrir o endereço HTTPS publicado e testar o login e os módulos.

`npm install` instala `qrcodejs` e o script `postinstall` copia a biblioteca para `public/qrcode.min.js`.

## Teste no computador
Requer Node.js 20 ou superior:
```bash
npm install
npm start
```
Abrir `http://localhost:3000`.

## Teste do leitor QR físico
- Ligar um leitor USB configurado em modo teclado (HID/keyboard wedge).
- No SGE, abrir **Identificação QR**.
- Clicar no campo de leitura e ler um cartão emitido pelo próprio SGE.
- O leitor deve enviar Enter no fim do código.
- O SGE mostra a ficha encontrada; não cria presenças.

## Antes de produção real
É obrigatório concluir e testar: autenticação no servidor, API de dados, base PostgreSQL/Supabase, isolamento multi-escolas validado, permissões por função, proteção de dados pessoais, cópias de segurança, auditoria, gestão de sessões e recuperação de conta. Nunca colocar a chave `service_role` no JavaScript do navegador ou no GitHub.
