
/* ==========================================================================
   CLÍNICA DE DRENAGEM TECHSYSTEM
   JAVASCRIPT — PÁGINA DE CONTATO
   ========================================================================== */

(function () {
    'use strict';

    const form = document.getElementById('contact-form');

    if (!form) return;

    /* =========================================================
       1. ELEMENTOS HTML
       ========================================================= */

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const phoneInput = document.getElementById('contact-phone');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const consentInput = document.getElementById('contact-consent');

    const feedback = document.getElementById('form-feedback');
    const counter = document.getElementById('message-counter');


    /* =========================================================
       2. TRATAMENTO E NORMALIZAÇÃO DE DADOS
       ========================================================= */

    function trimText(value) {
        return String(value || '')
            .trim()
            .replace(/\s+/g, ' ');
    }

    function normalizeName(value) {
        return trimText(value)
            .toLocaleLowerCase('pt-BR')
            .replace(
                /(^|[\s'-])(\p{L})/gu,
                function (match, separator, letter) {
                    return separator + letter.toLocaleUpperCase('pt-BR');
                }
            );
    }

    function normalizeEmail(value) {
        return String(value || '').trim().toLowerCase();
    }

    function normalizeSubject(value) {
        return trimText(value);
    }

    function normalizeMessage(value) {
        return String(value || '')
            .replace(/\r\n?/g, '\n')
            .split('\n')
            .map(function (line) {
                return line.replace(/[ \t]+/g, ' ').trim();
            })
            .join('\n')
            .trim();
    }

    function onlyDigits(value) {
        return String(value || '').replace(/\D/g, '');
    }


    /* =========================================================
       3. VERIFICAÇÃO DE CARACTERES REPETIDOS
       ========================================================= */

    function hasRepeatedLetters(value) {

        // Identifica três ou mais letras iguais consecutivas.
        return /(\p{L})\1{2,}/iu.test(value);

    }

    function repeatedLettersError(value) {

        if (hasRepeatedLetters(value)) {
            return 'Evite repetir a mesma letra três ou mais vezes seguidas.';
        }

        return '';
    }


    /* =========================================================
       4. MÁSCARA DE TELEFONE BRASILEIRO
       ========================================================= */

    const validAreaCodes = [
        '11', '12', '13', '14', '15',
        '16', '17', '18', '19',
        '21', '22', '24',
        '27', '28',
        '31', '32', '33', '34',
        '35', '37', '38',
        '41', '42', '43', '44',
        '45', '46', '47', '48', '49',
        '51', '53', '54', '55',
        '61', '62', '63', '64',
        '65', '66', '67', '68', '69',
        '71', '73', '74', '75', '77', '79',
        '81', '82', '83', '84', '85',
        '86', '87', '88', '89',
        '91', '92', '93', '94', '95',
        '96', '97', '98', '99'
    ];

    function formatBrazilianPhone(value) {

        const digits = onlyDigits(value).slice(0, 11);

        if (!digits) return '';

        if (digits.length <= 2) {
            return '(' + digits;
        }

        if (digits.length <= 6) {
            return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
        }

        if (digits.length <= 10) {
            return (
                '(' + digits.slice(0, 2) + ') ' +
                digits.slice(2, 6) + '-' +
                digits.slice(6)
            );
        }

        return (
            '(' + digits.slice(0, 2) + ') ' +
            digits.slice(2, 7) + '-' +
            digits.slice(7)
        );
    }


    /* =========================================================
       5. FORMATAÇÃO DE CPF
       ========================================================= */

    function formatCPF(value) {

        const digits = onlyDigits(value).slice(0, 11);

        return digits
            .replace(/^(\d{3})(\d)/, '$1.$2')
            .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/\.(\d{3})(\d)/, '.$1-$2');
    }


    /* =========================================================
       6. VALIDAÇÃO DO NOME
       ========================================================= */

    function validateName(value) {

        if (!value) {
            return 'Informe seu nome completo.';
        }

        if (value.length < 3) {
            return 'O nome deve ter pelo menos 3 caracteres.';
        }

        if (value.length > 80) {
            return 'O nome deve ter no máximo 80 caracteres.';
        }

        if (!/^\p{L}+(?:\s+\p{L}+)*$/u.test(value)) {
            return 'Use somente letras e espaços, sem números ou caracteres especiais.';
        }

        const nameParts = value.split(/\s+/);

        if (nameParts.length < 2) {
            return 'Informe seu nome e sobrenome.';
        }

        return '';
    }


    /* =========================================================
       7. VALIDAÇÃO DO E-MAIL
       ========================================================= */

    const commonEmailTypos = {

        'gmial.com': 'gmail.com',
        'gmai.com': 'gmail.com',
        'gmal.com': 'gmail.com',
        'gamil.com': 'gmail.com',
        'gmaill.com': 'gmail.com',
        'gmail.con': 'gmail.com',
        'gmail.co': 'gmail.com',

        'hotnail.com': 'hotmail.com',
        'hotmai.com': 'hotmail.com',
        'hotmial.com': 'hotmail.com',

        'outlok.com': 'outlook.com',
        'outllook.com': 'outlook.com',
        'outloo.com': 'outlook.com',

        'yaho.com': 'yahoo.com',
        'yahooo.com': 'yahoo.com'

    };

    function validateEmail(value) {

        if (!value) {
            return 'Informe seu e-mail.';
        }

        if (/\s/.test(value)) {
            return 'O e-mail não pode conter espaços.';
        }

        if (value.length > 120) {
            return 'O e-mail deve ter no máximo 120 caracteres.';
        }

        const parts = value.split('@');

        if (
            parts.length !== 2 ||
            !parts[0] ||
            !parts[1]
        ) {
            return 'Digite um e-mail válido.';
        }

        const localPart = parts[0];
        const domain = parts[1].toLowerCase();

        if (commonEmailTypos[domain]) {
            return (
                'Verifique o domínio. Você quis dizer ' +
                commonEmailTypos[domain] + '?'
            );
        }

        // Números permitidos antes do @.
        // Números não permitidos no domínio.

        const emailPattern =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z-]+(?:\.[a-zA-Z-]+)+$/;

        if (!emailPattern.test(value)) {
            return 'Digite um e-mail válido.';
        }

        if (
            localPart.startsWith('.') ||
            localPart.endsWith('.') ||
            localPart.includes('..')
        ) {
            return 'Verifique a estrutura do seu e-mail.';
        }

        const domainParts = domain.split('.');
        const extension = domainParts[domainParts.length - 1];

        if (extension.length < 2) {
            return 'O domínio do e-mail é inválido.';
        }

        return '';
    }


    /* =========================================================
       8. VALIDAÇÃO DO TELEFONE
       ========================================================= */

    function validatePhone(value) {

        const digits = onlyDigits(value);

        if (!digits) {
            return 'Informe seu telefone com DDD.';
        }

        if (digits.length !== 10 && digits.length !== 11) {
            return 'Informe um telefone com DDD e 10 ou 11 dígitos.';
        }

        const ddd = digits.slice(0, 2);

        if (!validAreaCodes.includes(ddd)) {
            return 'Informe um DDD brasileiro válido.';
        }

        if (
            digits.length === 11 &&
            digits.charAt(2) !== '9'
        ) {
            return 'Celulares devem começar com 9 após o DDD.';
        }

        if (
            digits.length === 10 &&
            !/[2-5]/.test(digits.charAt(2))
        ) {
            return 'Confira o número do telefone fixo.';
        }

        return '';
    }


    /* =========================================================
       9. VALIDAÇÃO DO ASSUNTO
       ========================================================= */

    function validateSubject(value) {

        if (!value) {
            return 'Informe o assunto do contato.';
        }

        if (value.length < 3) {
            return 'O assunto deve ter pelo menos 3 caracteres.';
        }

        if (value.length > 100) {
            return 'O assunto deve ter no máximo 100 caracteres.';
        }

        // Bloqueia letras repetidas.
        const repeatedError = repeatedLettersError(value);

        if (repeatedError) {
            return repeatedError;
        }

        return '';
    }


    /* =========================================================
       10. VALIDAÇÃO DA MENSAGEM
       ========================================================= */

    function validateMessage(value) {

        if (!value) {
            return 'Escreva sua mensagem.';
        }

        if (value.length < 20) {
            return 'A mensagem deve ter pelo menos 20 caracteres.';
        }

        if (value.length > 1000) {
            return 'A mensagem deve ter no máximo 1000 caracteres.';
        }

        // Bloqueia letras repetidas.
        const repeatedError = repeatedLettersError(value);

        if (repeatedError) {
            return repeatedError;
        }

        return '';
    }


    /* =========================================================
       11. CONFIGURAÇÃO DOS CAMPOS
       ========================================================= */

    const fields = [

        {
            input: nameInput,
            error: document.getElementById('error-name'),
            validate: validateName,
            normalize: normalizeName
        },

        {
            input: emailInput,
            error: document.getElementById('error-email'),
            validate: validateEmail,
            normalize: normalizeEmail
        },

        {
            input: phoneInput,
            error: document.getElementById('error-phone'),
            validate: validatePhone,
            normalize: formatBrazilianPhone
        },

        {
            input: subjectInput,
            error: document.getElementById('error-subject'),
            validate: validateSubject,
            normalize: normalizeSubject
        },

        {
            input: messageInput,
            error: document.getElementById('error-message'),
            validate: validateMessage,
            normalize: normalizeMessage
        }

    ];


    /* =========================================================
       12. EXIBIÇÃO DE ERROS
       ========================================================= */

    function setFieldError(field, message) {

        const group = field.input.closest('.form-group');

        field.error.textContent = message;

        if (group) {
            group.classList.toggle('has-error', Boolean(message));
        }

        field.input.setAttribute(
            'aria-invalid',
            message ? 'true' : 'false'
        );
    }


    function showConsentError(message) {

        const error = document.getElementById('error-consent');

        error.textContent = message;

        consentInput.setAttribute(
            'aria-invalid',
            message ? 'true' : 'false'
        );
    }


    function showFeedback(type, message) {

        feedback.className = 'form-feedback';
        feedback.textContent = message;

        if (type) {
            feedback.classList.add(
                'is-visible',
                'is-' + type
            );
        }
    }


    /* =========================================================
       13. NORMALIZAÇÃO E VALIDAÇÃO DOS CAMPOS
       ========================================================= */

    function validateField(field, normalize) {

        let value = field.input.value;

        if (normalize) {
            value = field.normalize(value);
            field.input.value = value;
        }

        const error = field.validate(value);

        setFieldError(field, error);

        return !error;
    }


    /* =========================================================
       14. CONTADOR DE CARACTERES
       ========================================================= */

    function updateCounter() {

        const length = normalizeMessage(
            messageInput.value
        ).length;

        counter.textContent = length + '/1000';
    }


    /* =========================================================
       15. MÁSCARA AUTOMÁTICA DE TELEFONE
       ========================================================= */

    phoneInput.addEventListener('input', function () {

        const start = phoneInput.selectionStart;
        const oldLength = phoneInput.value.length;

        phoneInput.value = formatBrazilianPhone(
            phoneInput.value
        );

        const newLength = phoneInput.value.length;

        const position = Math.max(
            0,
            start + (newLength - oldLength)
        );

        try {
            phoneInput.setSelectionRange(position, position);
        } catch (error) {
            // Compatibilidade com navegadores.
        }

        const phoneField = fields[2];

        if (
            phoneInput.getAttribute('aria-invalid') === 'true'
        ) {
            validateField(phoneField, false);
        }

        clearFeedbackOnEdit();
    });


    /* =========================================================
       16. EVENTOS DOS CAMPOS
       ========================================================= */

    fields.forEach(function (field) {

        field.input.addEventListener('blur', function () {
            validateField(field, true);
        });

        field.input.addEventListener('input', function () {

            if (
                field.input.getAttribute('aria-invalid') === 'true'
            ) {
                validateField(field, false);
            }

            clearFeedbackOnEdit();

            if (field.input === messageInput) {
                updateCounter();
            }

        });

    });


    /* =========================================================
       17. CONSENTIMENTO LGPD
       ========================================================= */

    consentInput.addEventListener('change', function () {

        showConsentError(
            consentInput.checked
                ? ''
                : 'É necessário concordar com a utilização dos dados para continuar.'
        );

        clearFeedbackOnEdit();

    });


    /* =========================================================
       18. LIMPAR FEEDBACK AO EDITAR
       ========================================================= */

    function clearFeedbackOnEdit() {

        if (feedback.textContent) {
            showFeedback('', '');
        }

    }


    /* =========================================================
       19. ENVIO E VALIDAÇÃO FINAL
       ========================================================= */

    form.addEventListener('submit', function (event) {

        event.preventDefault();

        let firstInvalid = null;

        // Valida todos os campos.
        fields.forEach(function (field) {

            const valid = validateField(field, true);

            if (!valid && !firstInvalid) {
                firstInvalid = field.input;
            }

        });


        // Valida consentimento.
        if (!consentInput.checked) {

            showConsentError(
                'É necessário concordar com a utilização dos dados para continuar.'
            );

            if (!firstInvalid) {
                firstInvalid = consentInput;
            }

        } else {

            showConsentError('');

        }


        updateCounter();


        // Interrompe se houver erros.
        if (firstInvalid) {

            showFeedback(
                'error',
                'Revise os campos destacados antes de continuar.'
            );

            firstInvalid.focus();

            return;
        }


        /* =====================================================
           20. PREPARAÇÃO PARA FUTURA API JAVA / SPRING BOOT
    
           Não realiza envio real.
           Não armazena dados.
           ===================================================== */

        const contactPayload = {

            nome: normalizeName(nameInput.value),

            email: normalizeEmail(emailInput.value),

            telefone: onlyDigits(phoneInput.value),

            assunto: normalizeSubject(subjectInput.value),

            mensagem: normalizeMessage(messageInput.value),

            consentimento: consentInput.checked

        };


        if (!contactPayload.consentimento) {
            return;
        }


        showFeedback(
            'info',
            'Dados validados corretamente no navegador. O envio ainda não está disponível e nenhuma mensagem foi enviada ou armazenada.'
        );

        feedback.focus();

    });

    updateCounter();


    // Formatadores disponíveis para uso futuro.
    window.contactFormatters = {

        formatPhone: formatBrazilianPhone,

        formatCPF: formatCPF

    };

})();
