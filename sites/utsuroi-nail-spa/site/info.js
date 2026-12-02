const filters = [...document.querySelectorAll('[data-faq-filter]')];
const answers = [...document.querySelectorAll('[data-faq-category]')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.faqFilter;
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    for (const answer of answers) answer.hidden = answer.dataset.faqCategory !== category;
  });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  contactForm.querySelector('[type="submit"]').disabled = false;
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    contactForm.querySelector('output').textContent = '入力欄を確認しました。内容の送信・保存は行っていません。';
  });
}
