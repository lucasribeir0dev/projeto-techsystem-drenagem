/* ==========================================================================
   Clínica de Drenagem Linfática — script.js (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  /* ======================================================================
     MENU MOBILE
     ====================================================================== */
  function initMenu() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;

    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    }

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1180) setMenu(false);
    });
  }

  /* ======================================================================
     LINK ATIVO NO MENU (indicador verde na página atual)
     ====================================================================== */
  function initActiveNav() {
    var current = window.location.pathname.split('/').pop().toLowerCase();
    if (!current) current = 'index.html';

    document.querySelectorAll('.main-nav .nav-link').forEach(function (link) {
      var target = (link.getAttribute('href') || '').split('#')[0].split('?')[0].toLowerCase();
      var isCurrent = target === current;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ======================================================================
     PERGUNTAS FREQUENTES (acordeão com ícone + / −)
     ====================================================================== */
  function initFaq() {
    document.querySelectorAll('.faq-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var open = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!open));
        trigger.closest('.faq-item').classList.toggle('is-open', !open);
      });
    });
  }

  /* ======================================================================
     IMAGENS: se uma foto não existir, esconde o ícone de imagem quebrada
     ====================================================================== */
  function initImageFallback() {
    document.querySelectorAll('.media-frame img').forEach(function (img) {
      var frame = img.closest('.media-frame');
      function markEmpty() { frame.classList.add('is-empty'); }
      img.addEventListener('error', markEmpty);
      if (img.complete && img.naturalWidth === 0) markEmpty();
    });
  }

  /* ======================================================================
     FORMULÁRIO "FALE COM A CLÍNICA"
     ====================================================================== */

  // Endereço do serviço/backend que receberá a mensagem.
  // Enquanto estiver vazio, o formulário só VALIDA os dados e avisa que o
  // envio ainda não está ativo (nada é enviado nem finge ter sido enviado).
  // Quando existir um backend, coloque a URL aqui, por exemplo: '/api/contato'.
  var CONTACT_ENDPOINT = '';

  var SUBJECTS = {
    'corporal': 'Drenagem Linfática Corporal',
    'facial': 'Drenagem Linfática Facial',
    'pos-operatoria': 'Drenagem Linfática Pós-operatória'
  };

  var LIMITS = { nameMax: 80, emailMax: 254, emailLocalMax: 64, messageMin: 50, messageMax: 1000 };

  /* ---------- Normalização (tratamento dos dados) ---------- */

  // "   João     da   Silva  " -> "João da Silva"
  function normalizeName(value) {
    return value.normalize('NFC').replace(/\s+/g, ' ').trim();
  }

  function normalizeEmail(value) {
    return value.trim().toLowerCase();
  }

  // Mantém acentos e pontuação; só limpa espaços sobrando e linhas em branco demais.
  function normalizeMessage(value) {
    return value
      .normalize('NFC')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/ ?\n ?/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* ---------- Validações (retornam texto do erro ou '' se estiver ok) ---------- */

  function validateName(name) {
    if (!name) return 'Informe seu nome completo.';
    if (name.length > LIMITS.nameMax) return 'O nome pode ter no máximo ' + LIMITS.nameMax + ' caracteres.';

    // Só letras (com acentos), espaços, apóstrofo e hífen.
    if (!/^\p{L}+(?:[ '’-]\p{L}+)*$/u.test(name)) {
      return 'Use apenas letras e espaços, sem números ou símbolos (como @).';
    }

    var words = name.split(' ').filter(function (word) {
      return word.replace(/['’-]/g, '').length >= 2;
    });
    if (words.length < 2) return 'Informe nome e sobrenome completos.';

    var repeatedLetters = /(\p{L})\1{2,}/iu.test(name);
    var wordWithOneLetter = words.some(function (word) {
      return new Set(word.toLowerCase().replace(/['’-]/g, '')).size === 1;
    });
    if (repeatedLetters || wordWithOneLetter) {
      return 'Esse nome parece incorreto. Confira se digitou corretamente.';
    }
    return '';
  }

  function validateEmail(email) {
    if (!email) return 'Informe seu e-mail.';
    if (/\s/.test(email)) return 'O e-mail não pode ter espaços.';
    if (email.length > LIMITS.emailMax) return 'O e-mail está muito longo.';
    if (email.indexOf('@') === -1) return 'O e-mail precisa ter o símbolo @ (exemplo: nome@dominio.com.br).';

    var parts = email.split('@');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return 'Informe o usuário antes do @ e o domínio depois dele.';
    }

    var local = parts[0];
    var labels = parts[1].split('.');
    if (labels.length < 2) return 'O e-mail precisa de um domínio completo, como @gmail.com.';

    var localOk = local.length <= LIMITS.emailLocalMax && /^[a-z0-9]+(?:[._+-][a-z0-9]+)*$/.test(local);
    var labelsOk = labels.every(function (label) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(label); });
    var tldOk = /^[a-z]{2,}$/.test(labels[labels.length - 1]);

    if (!localOk || !labelsOk || !tldOk) return 'Informe um e-mail válido, como nome@dominio.com.br.';
    return '';
  }

  function validateSubject(value) {
    if (!Object.prototype.hasOwnProperty.call(SUBJECTS, value)) {
      return 'Selecione um dos assuntos da lista.';
    }
    return '';
  }

  function validateMessage(message) {
    if (!message) return 'Escreva sua mensagem.';
    if (message.length < LIMITS.messageMin) {
      return 'A mensagem precisa ter pelo menos ' + LIMITS.messageMin + ' caracteres (faltam ' + (LIMITS.messageMin - message.length) + ').';
    }
    if (message.length > LIMITS.messageMax) {
      return 'A mensagem pode ter no máximo ' + LIMITS.messageMax + ' caracteres.';
    }

    var letters = (message.match(/\p{L}/gu) || []).length;
    var visibleChars = message.replace(/\s/g, '').length;
    if (letters / visibleChars < 0.6) {
      return 'Escreva sua mensagem com palavras, não só com números ou símbolos.';
    }

    if (/([\p{L}\p{N}])\1{3,}/iu.test(message)) {
      return 'A mensagem tem letras repetidas em sequência. Escreva com frases completas.';
    }

    var isolatedLetters = message.split(/\s+/).filter(function (token) {
      return /^\p{L}$/u.test(token) && !/^[aeoàé]$/iu.test(token);
    }).length;
    if (isolatedLetters > 2) return 'Evite letras soltas. Escreva palavras e frases completas.';

    var words = message.toLowerCase().match(/\p{L}{2,}/gu) || [];
    var distinctWords = new Set(words).size;
    var looksRandom = /[bcdfghjklmnpqrstvwxz]{6,}/i.test(message);
    if (words.length < 5 || distinctWords < 4 || looksRandom) {
      return 'Escreva sua dúvida com frases completas e palavras separadas.';
    }
    return '';
  }

  /* ---------- Envio (pronto para integração futura) ---------- */

  function sendContactForm(data) {
    if (!CONTACT_ENDPOINT) return Promise.reject(new Error('NO_ENDPOINT'));

    return fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP_' + response.status);
    });
  }

  /* ---------- Montagem do formulário ---------- */

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var submitButton = document.getElementById('contact-submit');
    var feedback = document.getElementById('form-feedback');
    var counter = document.getElementById('count-message');
    var isSubmitting = false;

    var fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        normalize: normalizeName,
        validate: validateName
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        normalize: normalizeEmail,
        validate: validateEmail
      },
      subject: {
        input: document.getElementById('contact-subject'),
        error: document.getElementById('error-subject'),
        normalize: function (value) { return value; },
        validate: validateSubject
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        normalize: normalizeMessage,
        validate: validateMessage
      }
    };
    var fieldList = Object.keys(fields).map(function (key) { return fields[key]; });

    function showFieldError(field, message) {
      var group = field.input.closest('.form-group');
      field.error.textContent = message;
      group.classList.toggle('has-error', message !== '');
      field.input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
    }

    // Normaliza o valor, escreve o resultado tratado no campo e valida.
    function checkField(field, rewriteValue) {
      var cleaned = field.normalize(field.input.value);
      if (rewriteValue && cleaned !== field.input.value) field.input.value = cleaned;
      var message = field.validate(cleaned);
      showFieldError(field, message);
      return message === '';
    }

    function showFeedback(type, text) {
      feedback.className = 'form-feedback' + (type ? ' is-' + type : '');
      feedback.textContent = text;
    }

    function updateCounter() {
      counter.textContent = String(normalizeMessage(fields.message.input.value).length);
    }

    function setSubmitting(state) {
      isSubmitting = state;
      submitButton.disabled = state;
      form.setAttribute('aria-busy', String(state));
      submitButton.textContent = state ? 'Verificando...' : 'Enviar mensagem';
    }

    fieldList.forEach(function (field) {
      var isSelect = field.input.tagName === 'SELECT';

      field.input.addEventListener(isSelect ? 'change' : 'blur', function () {
        checkField(field, true);
      });

      field.input.addEventListener('input', function () {
        if (field.input.closest('.form-group').classList.contains('has-error')) checkField(field, false);
        if (feedback.textContent) showFeedback('', '');
      });
    });

    fields.message.input.addEventListener('input', updateCounter);

    // Evita que o campo perca o foco ao apertar o botão: sem isso, a mensagem de erro
    // aparece, o botão "pula" para baixo e o clique é perdido.
    submitButton.addEventListener('mousedown', function (event) { event.preventDefault(); });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      var firstInvalid = null;
      fieldList.forEach(function (field) {
        if (!checkField(field, true) && !firstInvalid) firstInvalid = field.input;
      });
      updateCounter();

      if (firstInvalid) {
        showFeedback('error', 'Revise os campos indicados e tente novamente.');
        firstInvalid.focus();
        return;
      }

      var data = {
        nome: fields.name.input.value,
        email: fields.email.input.value,
        assunto: SUBJECTS[fields.subject.input.value],
        assuntoCodigo: fields.subject.input.value,
        mensagem: fields.message.input.value
      };

      setSubmitting(true);
      showFeedback('', '');

      sendContactForm(data)
        .then(function () {
          form.reset();
          fieldList.forEach(function (field) { showFieldError(field, ''); field.input.removeAttribute('aria-invalid'); });
          updateCounter();
          showFeedback('success', 'Mensagem enviada com sucesso. Em breve entraremos em contato.');
        })
        .catch(function (error) {
          if (error && error.message === 'NO_ENDPOINT') {
            // Sem backend: os dados estão válidos, mas nada foi enviado.
            showFeedback('info', 'Aviso: seus dados estão corretos, mas o envio por este formulário ainda não está ativo. Para falar com a clínica agora, use o botão de WhatsApp.');
          } else {
            showFeedback('error', 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes.');
          }
        })
        .then(function () {
          setSubmitting(false);
        });
    });
  }

  /* ======================================================================
     INICIALIZAÇÃO
     ====================================================================== */
  initMenu();
  initActiveNav();
  initFaq();
  initImageFallback();
  initContactForm();
})();