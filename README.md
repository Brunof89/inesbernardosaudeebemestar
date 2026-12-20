# Inês Bernardo · Website profissional

Website profissional, em português de Portugal, para Inês Bernardo, especialista em Medicina Tradicional Chinesa e Naturopatia. A biografia, os serviços, a preparação para consultas, os contactos e a informação publicada sobre as aulas de yoga foram recolhidos do [website profissional original](https://www.inesbernardosaudeebemestar.com/). Inclui um assistente informativo, com respostas de recurso e integração opcional com a API da OpenAI.

O site original declara prática clínica desde 2009 e cédulas profissionais de Medicina Chinesa, Acupuntura e Naturopatia. Apresenta acupuntura, fitoterapia chinesa, moxabustão, ventosaterapia, massagem Tui Na, dietoterapia e Naturopatia. Contactos publicados: WhatsApp +351 916 830 954 e `inesbernardosaudeebemestar@gmail.com`.

## Executar

Requer Node.js 18 ou mais recente. Não são necessárias dependências.

```sh
npm start
```

Visita [http://localhost:3000](http://localhost:3000). Se essa porta estiver ocupada, inicia o servidor com `PORT=3001 npm start`. Para escolher outra porta, define `PORT` no ambiente.

## Configurar o assistente de IA

O assistente funciona sem credenciais e apresenta respostas informativas alternativas. Para ativar respostas geradas por IA, define `OPENAI_API_KEY` no ambiente do servidor e, opcionalmente, `OPENAI_MODEL` (por omissão, `gpt-4.1-mini`). A chave nunca é enviada para o navegador. O servidor usa a API compatível com a OpenAI em `/v1/chat/completions`.

Por exemplo, inicia o servidor com as variáveis definidas no ambiente de execução. Nunca publiques uma chave num ficheiro servido ao cliente ou num repositório público. O assistente apresenta-se como virtual, limita o número e o tamanho das mensagens e não é destinado a diagnóstico ou aconselhamento médico.

## Antes de publicar

- Confirma a autorização para reutilizar `assets/ines-bernardo.jpg`, o retrato publicado no website original, antes de publicar. Substitui `assets/consultation.jpg` por uma fotografia autorizada do espaço de tratamento da Inês, quando disponível.
- Confirma diretamente os preços, disponibilidade e morada exata de consultas. O site original indica o espaço Joana Sanches Saúde, em Lisboa, e atendimento exclusivamente por marcação.
- Confirma com o Espaço Seed se o horário de yoga publicado (quarta-feira, das 8h às 9h15) continua atual.
- O formulário de primeira consulta do site original redireciona atualmente para o início de sessão Google. Confirma um formulário público antes de voltar a ligá-lo.
- Configura a chave da API apenas no servidor e define os avisos de privacidade e tratamento de dados aplicáveis ao serviço escolhido.
- Publica sobre HTTPS e revê as indicações de emergência adequadas ao público e à localização da clínica.