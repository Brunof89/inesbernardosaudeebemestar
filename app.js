const widget = document.querySelector('[data-assistant-widget]');
const launcher = document.querySelector('.assistant-launcher');
const panel = document.querySelector('.assistant-panel');
const closeButton = document.querySelector('.chat-close');
const messages = document.querySelector('.chat-messages');
const form = document.querySelector('.chat-form');
const input = document.querySelector('#chat-input');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
let conversation = [];
let pending = false;

document.querySelector('#current-year').textContent = String(new Date().getFullYear());

function openAssistant() {
  panel.hidden = false;
  launcher.setAttribute('aria-expanded', 'true');
  window.setTimeout(() => input.focus(), 50);
}

function closeAssistant() {
  panel.hidden = true;
  launcher.setAttribute('aria-expanded', 'false');
}

document.querySelectorAll('[data-open-assistant]').forEach((button) => button.addEventListener('click', openAssistant));

launcher.addEventListener('click', () => panel.hidden ? openAssistant() : closeAssistant());
closeButton.addEventListener('click', closeAssistant);

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Abrir navegação' : 'Fechar navegação');
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir navegação');
  });
});

function addMessage(role, content) {
  const message = document.createElement('div');
  message.className = `chat-message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
  const text = document.createElement('span');
  text.textContent = content;
  message.append(text);
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
}

function addSuggestionButtons() {
  const suggestions = document.createElement('div');
  suggestions.className = 'suggestion-list';
  suggestions.innerHTML = '<button type="button" data-suggestion="O que acontece na primeira consulta?">O que acontece numa consulta?</button><button type="button" data-suggestion="O que é a acupuntura?">O que é a acupuntura?</button>';
  messages.append(suggestions);
  messages.scrollTop = messages.scrollHeight;
  bindSuggestions(suggestions);
}

function bindSuggestions(container = messages) {
  container.querySelectorAll('[data-suggestion]').forEach((button) => {
    button.addEventListener('click', () => submitMessage(button.dataset.suggestion));
  });
}

bindSuggestions();

function guidedReply(question) {
  const normalized = question.toLocaleLowerCase('pt-PT');
  if (/urg[eê]ncia|emerg[eê]ncia|dor no peito|falta de ar|suic[ií]d|sangramento/.test(normalized)) {
    return 'Esta conversa não permite avaliar uma situação urgente. Liga para o 112 em caso de emergência ou contacta o SNS 24 pelo 808 24 24 24. Não aguardes por uma resposta online para procurar ajuda.';
  }
  if (/substitu|medica[cç][aã]o|medicamento|parar.*tratamento/.test(normalized)) {
    return 'Não. A acupuntura e a Medicina Tradicional Chinesa não substituem o teu médico, um diagnóstico, medicação prescrita ou outro tratamento convencional. Não alteres a medicação sem conversar com o profissional que te acompanha.';
  }
  if (/yoga|aula|quarta|seed/.test(normalized)) {
    return 'A página anuncia aulas de Hatha Vinyasa Yoga às quartas-feiras, das 8h às 9h15, no Espaço Seed, em Linda-a-Velha. Como o horário publicado pode mudar, confirma a disponibilidade e a morada atualizadas com a Inês ou diretamente com o Espaço Seed.';
  }
  if (/forma[cç][aã]o|c[eé]dula|qualifica|experi[eê]ncia|percurso|quem [eé]|desde quando/.test(normalized)) {
    return 'A Inês pratica clinicamente desde 2009. Concluiu uma formação de quatro anos em Naturopatia em 2011 e uma formação de cinco anos em Medicina Tradicional Chinesa em 2012. O website declara cédulas profissionais de Medicina Chinesa, Acupuntura e Naturopatia.';
  }
  if (/pagamento|reagend|cancel|anteced[eê]ncia/.test(normalized)) {
    return 'O website informa que o pagamento da sessão é feito no momento da marcação e pede pelo menos 24 horas de antecedência para reagendar. Confirma a política diretamente com a Inês ao marcar pelo WhatsApp +351 916 830 954.';
  }
  if (/primeir|consulta|sess[aã]o|avalia[cç][aã]o/.test(normalized)) {
    return 'Na primeira consulta, a Inês conversa contigo sobre a tua história de saúde, os teus hábitos e o teu estilo de vida para conhecer as tuas necessidades. Se forem relevantes, podes levar exames recentes, a lista da medicação e dos suplementos e notas sobre o que queres partilhar. A abordagem é individual, pensada para ti e para o teu contexto. Marca pelo WhatsApp +351 916 830 954 ou pelo email inesbernardosaudeebemestar@gmail.com. Evita partilhar informação pessoal ou clínica neste chat.';
  }
  if (/agulh|d[oó]i|segur|efeito|risco/.test(normalized)) {
    return 'Perguntas importantes para conversar diretamente com a Inês, que poderá avaliar o teu contexto e explicar-te a abordagem. Se tens receio das agulhas, vale a pena referi-lo antes de qualquer decisão. A adequação e eventuais riscos dependem de cada pessoa; não consigo avaliar isso por chat.';
  }
  if (/acupuntur|medicina chines|medicina tradicional|ventosa|fitoter|moxab|tu[ií].?na|naturop|dietoter|servi[cç]o|terapia/.test(normalized)) {
    return 'O website apresenta acupuntura, fitoterapia chinesa, moxabustão, ventosaterapia, massagem Tui Na, dietoterapia e Naturopatia. A relevância de qualquer abordagem é conversada individualmente com a Inês. Este assistente não avalia sintomas nem recomenda tratamentos.';
  }
  if (/marca|contact|pre[cç]o|valor|morada|localiza|hor[aá]rio|onde/.test(normalized)) {
    if (/yoga|aula|seed/.test(normalized)) {
      return 'A página anuncia aulas de Hatha Vinyasa Yoga às quartas-feiras, das 8h às 9h15, no Espaço Seed, em Linda-a-Velha. Como o horário pode mudar, confirma a disponibilidade e a morada atualizadas com a Inês ou diretamente com o Espaço Seed.';
    }
    return 'Para marcações e disponibilidade, contacta a Inês pelo WhatsApp +351 916 830 954 ou pelo email inesbernardosaudeebemestar@gmail.com. As consultas decorrem exclusivamente por marcação no espaço Joana Sanches Saúde, em Lisboa. O pagamento é feito no momento da marcação e, para reagendamentos, pede-se 24 horas de antecedência. Confirma a morada exata e os detalhes diretamente com a Inês.';
  }
  return 'Posso dar informação geral sobre como funciona uma consulta, acupuntura e Medicina Tradicional Chinesa. Não consigo diagnosticar, avaliar sintomas ou indicar tratamentos. Para perceber se uma abordagem é adequada para ti, conversa diretamente com a Inês e mantém informado o profissional de saúde que te acompanha.';
}

async function submitMessage(content) {
  if (pending || !content.trim()) return;
  const question = content.trim();
  pending = true;
  input.value = '';
  messages.querySelector('.suggestion-list')?.remove();
  addMessage('user', question);
  conversation.push({ role: 'user', content: question });

  const thinking = document.createElement('span');
  thinking.className = 'chat-thinking';
  thinking.textContent = 'A preparar uma resposta...';
  messages.append(thinking);

  let answer;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversation }),
    });
    if (!response.ok) throw new Error('A API não está disponível.');
    const result = await response.json();
    answer = result.reply || guidedReply(question);
  } catch {
    answer = guidedReply(question);
  }

  thinking.remove();
  addMessage('assistant', answer);
  conversation.push({ role: 'assistant', content: answer });
  if (conversation.length > 10) conversation = conversation.slice(-10);
  addSuggestionButtons();
  pending = false;
  input.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  submitMessage(input.value);
});

widget.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.hidden) closeAssistant();
});

document.addEventListener('click', (event) => {
  if (!panel.hidden && !widget.contains(event.target) && !event.target.closest('[data-open-assistant]')) closeAssistant();
});