document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('anamnesisForm');
  const successModal = document.getElementById('anamnesisSuccess');
  const closeModalBtn = document.getElementById('closeModalBtn');

  function openSuccessModal() {
    successModal.classList.add('is-visible');
  }

  function closeSuccessModal() {
    successModal.classList.remove('is-visible');
  }

  // Abre o pop-up ao enviar o formulário
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      openSuccessModal();
    });
  }

  // Fecha ao clicar no botão "X"
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeSuccessModal);
  }

  // Fecha ao clicar fora da caixa branca (no fundo escuro)
  if (successModal) {
    successModal.addEventListener('click', (e) => {
      if (e.target === successModal) {
        closeSuccessModal();
      }
    });
  }

  // Fecha ao pressionar a tecla Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal?.classList.contains('is-visible')) {
      closeSuccessModal();
    }
  });
});