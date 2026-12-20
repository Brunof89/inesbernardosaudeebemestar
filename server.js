const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT) || 3000;
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const systemPrompt = `És o assistente informativo do website profissional de Inês Bernardo. Responde em português de Portugal, com serenidade, clareza e concisão. Factos confirmados pelo website: Inês pratica clinicamente desde 2009; concluiu formação de quatro anos em Naturopatia em 2011 e formação de cinco anos em Medicina Tradicional Chinesa em 2012; declara cédulas profissionais de Medicina Chinesa, Acupuntura e Naturopatia. Serviços publicados: Medicina Tradicional Chinesa, acupuntura, fitoterapia chinesa, moxabustão, ventosaterapia, massagem Tui Na, dietoterapia e Naturopatia. É professora de yoga certificada pela Yoga Alliance Professionals; completou formação de 200 horas em 2025. A página de origem anuncia aulas de Hatha Vinyasa Yoga às quartas-feiras, das 8h às 9h15, no Espaço Seed, Av. 25 de Abril de 1974, 35, 1.º D, 2795-224 Linda-a-Velha; pede confirmação de disponibilidade e horário atualizados. As consultas realizam-se no espaço Joana Sanches Saúde, em Lisboa, exclusivamente por marcação; pede confirmação da morada exata antes da deslocação. Contactos publicados: WhatsApp +351 916 830 954; email inesbernardosaudeebemestar@gmail.com. O pagamento é feito no agendamento; para reagendar, solicita-se aviso prévio de pelo menos 24 horas. A página original do formulário de primeira consulta atualmente requer autenticação Google, por isso não indiques que o formulário está acessível. Usa apenas estes factos; não inventes preços, endereço postal da consulta, horários de consulta, resultados, diagnósticos nem credenciais. Explica práticas apenas de forma geral. Não diagnostiques, não prescrevas nem solicites dados de saúde ou informação pessoal. Recomenda acompanhamento médico convencional; nunca sugiras substituí-lo. Para emergência, recomenda 112; para orientação urgente, SNS 24: 808 24 24 24.`;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 12_000) {
        reject(new Error('O pedido é demasiado grande.'));
        request.destroy();
      }
    });
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });
}

function getGuidedReply(question) {
  const normalized = question.toLocaleLowerCase('pt-PT');
  if (/urg[eê]ncia|emerg[eê]ncia|dor no peito|falta de ar|suic[ií]d|sangramento/.test(normalized)) {
    return 'Esta conversa não permite avaliar uma situação urgente. Liga para o 112 em caso de emergência ou contacta o SNS 24 pelo 808 24 24 24. Não aguardes por uma resposta online para procurar ajuda.';
  }
  if (/substitu|medica[cç][aã]o|medicamento|parar.*tratamento/.test(normalized)) {
    return 'Não. Estas práticas não substituem o teu médico, um diagnóstico, medicação prescrita ou outro tratamento convencional. Não alteres a medicação sem conversar com o profissional que te acompanha.';
  }
  if (/forma[cç][aã]o|c[eé]dula|qualifica|experi[eê]ncia|percurso|quem [eé]|desde quando/.test(normalized)) {
    return 'A Inês pratica clinicamente desde 2009. Concluiu uma formação de quatro anos em Naturopatia em 2011 e uma formação de cinco anos em Medicina Tradicional Chinesa em 2012. O website declara cédulas profissionais de Medicina Chinesa, Acupuntura e Naturopatia.';
  }
  if (/yoga|aula|quarta|seed/.test(normalized)) {
    return 'A página anuncia aulas de Hatha Vinyasa Yoga às quartas-feiras, das 8h às 9h15, no Espaço Seed, em Linda-a-Velha. Como o horário publicado pode mudar, confirma disponibilidade e morada atualizadas com a Inês ou diretamente com o Espaço Seed.';
  }
  if (/marca|contact|pre[cç]o|valor|consulta|morada|localiza|onde|disponibilidade/.test(normalized)) {
    return 'Para marcar ou confirmar disponibilidade, contacta a Inês pelo WhatsApp +351 916 830 954 ou pelo email inesbernardosaudeebemestar@gmail.com. As consultas decorrem, exclusivamente por marcação, no espaço Joana Sanches Saúde, em Lisboa. Confirma a morada exata e os valores diretamente com a Inês.';
  }
  if (/acupuntur|medicina chines|tradicional|ventos|ventosa|fitoter|moxab|tu[ií].?na|naturop|dietoter/.test(normalized)) {
    return 'O website apresenta acupuntura, fitoterapia chinesa, moxabustão, ventosaterapia, massagem Tui Na, dietoterapia e Naturopatia. A relevância de qualquer abordagem é conversada individualmente com a Inês. Este assistente não avalia sintomas nem recomenda tratamentos.';
  }
  if (/primeir|prepar|trazer|levar|an[aá]lis|document/.test(normalized)) {
    return 'Para uma primeira consulta, o website sugere trazer exames ou análises recentes (se os tiveres e forem relevantes), uma lista da medicação e dos suplementos e notas sobre o que queres partilhar. Roupa confortável pode ser útil, especialmente para acupuntura ou Tui Na. Não partilhes dados pessoais ou de saúde neste chat.';
  }
  return 'Posso ajudar com informação publicada sobre os serviços, o percurso profissional, yoga e contactos para marcação. Não consigo diagnosticar, avaliar sintomas ou indicar tratamentos. O que gostarias de saber?';
}

async function handleChat(request, response) {
  let payload;
  try {
    payload = JSON.parse(await readBody(request));
  } catch {
    if (!response.destroyed) sendJson(response, 400, { error: 'Não foi possível ler a mensagem.' });
    return;
  }

  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  const history = messages
    .filter((message) => ['user', 'assistant'].includes(message.role) && typeof message.content === 'string')
    .slice(-10)
    .map(({ role, content }) => ({ role, content: content.slice(0, 1200) }));

  if (!history.at(-1)?.content.trim()) {
    sendJson(response, 400, { error: 'Escreve uma mensagem para começar.' });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    const latestMessage = history.at(-1).content.toLocaleLowerCase('pt-PT');
    if (/urg[eê]ncia|emerg[eê]ncia|dor no peito|falta de ar|suic[ií]d|sangramento/.test(latestMessage)) {
      sendJson(response, 200, {
        mode: 'guided',
        reply: 'Esta conversa não permite avaliar uma situação urgente. Liga para o 112 em caso de emergência ou contacta o SNS 24 pelo 808 24 24 24. Não aguardes por uma resposta online para procurar ajuda.',
      });
      return;
    }
    sendJson(response, 200, {
      mode: 'guided',
      reply: getGuidedReply(latestMessage),
    });
    return;
  }

  try {
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        max_tokens: 350,
        messages: [{ role: 'system', content: systemPrompt }, ...history],
      }),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      sendJson(response, 502, { error: 'O assistente está temporariamente indisponível. Tenta novamente daqui a pouco.' });
      return;
    }
    sendJson(response, 200, {
      mode: 'ai',
      reply: data.choices?.[0]?.message?.content || 'Não consegui preparar uma resposta. Experimenta perguntar de outra forma.',
    });
  } catch {
    sendJson(response, 502, { error: 'Não foi possível ligar ao assistente. Tenta novamente daqui a pouco.' });
  }
}

http.createServer(async (request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;

  if (pathname === '/api/chat' && request.method === 'POST') {
    await handleChat(request, response);
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end('Method not allowed');
    return;
  }

  let requestedPath;
  try {
    requestedPath = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  } catch {
    response.writeHead(400);
    response.end('Bad request');
    return;
  }
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  });
}).listen(port, () => {
  console.log(`Inês Bernardo website available at http://localhost:${port}`);
});