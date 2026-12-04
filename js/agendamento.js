    const state = {
      service: 'Drenagem Corporal',
      price: 'R$ 160,00',
      date: '02/12/2026',
      time: '14:00'
    };

    document.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.service-card').forEach(c => {
          c.classList.remove('selected');
          const icon = c.querySelector('.material-symbols-outlined');
          if (icon) {
            icon.textContent = 'radio_button_unchecked';
            icon.classList.remove('icon-checked');
            icon.classList.add('icon-unchecked');
          }
        });
        card.classList.add('selected');
        const icon = card.querySelector('.material-symbols-outlined');
        if (icon) {
          icon.textContent = 'check_circle';
          icon.classList.remove('icon-unchecked');
          icon.classList.add('icon-checked');
        }
        state.service = card.dataset.service;
        state.price = card.dataset.price;
      });
    });

    function selectDate(btn, dateStr) {
      document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.date = dateStr;
      document.getElementById('selectedDateLabel').textContent = dateStr;
    }

    function selectTime(btn, timeStr) {
      document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.time = timeStr;
    }

    function checkRisk() {
      const radios = document.querySelectorAll('#healthQuestions input[type="radio"]:checked');
      let anyYes = false;
      let absYes = false;

      radios.forEach(r => {
        if (r.value === 'sim') {
          anyYes = true;
          if (r.dataset.absolute === 'true') absYes = true;
        }
      });

      const alertBox = document.getElementById('riskAlert');
      const absMsg = document.getElementById('absoluteBlockMsg');
      const nextBtn = document.getElementById('toStep4Btn');

      alertBox.classList.toggle('is-visible', anyYes);
      absMsg.classList.toggle('is-visible', absYes);
      nextBtn.disabled = absYes;
    }

    function goToStep(step) {
      [1, 2, 3, 4].forEach(i => {
        const panel = document.getElementById('step' + i);
        panel.classList.toggle('is-visible', i === step);

        const ind = document.querySelector(`[data-step-ind="${i}"]`);
        ind.classList.toggle('active', i <= step);
      });

      if (step === 4) {
        document.getElementById('sumService').textContent = state.service;
        document.getElementById('sumPrice').textContent = state.price;
        document.getElementById('sumProf').textContent = document.getElementById('profSelect').value;
        document.getElementById('sumUnit').textContent = document.getElementById('unitSelect').value;
        document.getElementById('sumDateTime').textContent = state.date + ' às ' + state.time;
      }
    }

    function confirmBooking() {
      document.getElementById('confirmView').classList.add('is-hidden');
      document.getElementById('successView').classList.add('is-visible');
    }

    document.querySelectorAll('.payment-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('active-pay'));
        opt.classList.add('active-pay');
      });
    });