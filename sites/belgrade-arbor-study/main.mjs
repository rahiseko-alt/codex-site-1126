import './style.css';
import './secondary.css';
import { renderSecondary, connectSecondary } from './secondary.mjs';
import { home, connectHome } from './home.mjs';

const links = [
  ['Home','/en'], ['3D Experience','/en/3d'], ['Residences','/en/residences'],
  ['Business','/en/business'], ['Retail Spaces','/en/retail-spaces'],
  ['Location','/en#Around'], ['Amenities','/en#Amenities'], ['Contact','/en/contact'],
  ['About the investor','/en/about-the-investor'], ['FAQ','/en/faq'],
];
const logo = '<span class="mark" aria-hidden="true">U<span>F</span></span><span>URBAN<br>FORMS</span>';
const navigation = links.map(([title, href]) => `<a href="${href}">${title}</a>`).join('');
const header = `<header class="site-header">
  <button type="button" class="menu-trigger" aria-expanded="false" aria-controls="main-navigation" aria-label="Open navigation menu"><span aria-hidden="true">☰</span> Menu</button>
  <a class="brand" href="/en" aria-label="Urban Forms home">${logo}</a>
  <a class="header-contact" href="/en/contact">Enquire <span aria-hidden="true">↗</span></a>
</header>
<dialog class="menu-panel" id="main-navigation">
  <div class="menu-top"><span>Urban Forms / Belgrade</span><button type="button" class="menu-dismiss" aria-label="Close navigation menu">Close ×</button></div>
  <nav aria-label="Main menu">${navigation}</nav><a class="menu-inquire" href="/en/contact">Enquire ↗</a>
  <div class="menu-language" aria-label="Language"><span>EN</span><a href="https://belgradearbor.rs/sr" lang="sr">SR ↗</a></div>
</dialog>`;
const footer = `<footer class="site-footer">
  <form class="newsletter" aria-labelledby="newsletter-title">
    <h2 id="newsletter-title">Project updates</h2>
    <div class="newsletter-fields">
      <label>First name <input name="first-name" required autocomplete="given-name"></label>
      <label>Last name <input name="last-name" required autocomplete="family-name"></label>
      <label>Email <input name="email" required autocomplete="email" type="email"></label>
    </div>
    <label class="newsletter-consent"><input name="consent" type="checkbox" required> I have read the <a href="/en/privacy-policy">privacy information</a>.</label>
    <button type="submit">Check form</button>
    <p role="status">To subscribe, use the <a href="https://belgradearbor.rs/en">official site</a>.</p>
  </form>
  <div class="foot-brand"><a class="brand" href="/en" aria-label="Urban Forms home">${logo}</a><p>An independent study of the Belgrade Arbor website.</p></div>
  <nav aria-label="Footer">${navigation}</nav>
  <div class="foot-links"><a href="/en/privacy-policy">Privacy policy</a><a href="https://belgradearbor.rs/en">Official project site ↗</a><a href="tel:+38169684444">+381 69 684 444 ↗</a>
  <a href="https://www.instagram.com/belgradearbor/">Instagram ↗</a><a href="https://www.linkedin.com/company/belgrade-arbor">LinkedIn ↗</a><a href="https://www.facebook.com/belgradearbor/">Facebook ↗</a></div>
  <p class="foot-note">Illustrations are conceptual. Contact the developer for official project information and specifications.</p>
</footer>`;
const path = location.pathname.replace(/\/$/, '') || '/';
const isHome = path === '/' || path === '/en';
const page = isHome ? { title: 'Urban Forms — Belgrade architectural study', html: home() } : renderSecondary(path) ?? {
  title: 'Page unavailable',
  html: '<main class="missing-page"><h1>Page unavailable</h1><p><a href="/en">Return to the study</a></p></main>',
};
document.title = page.title;
document.querySelector('#app').innerHTML = header + page.html + footer;
const dialog = document.querySelector('#main-navigation');
const trigger = document.querySelector('.menu-trigger');
trigger.addEventListener('click', () => {
  dialog.showModal();
  trigger.setAttribute('aria-expanded','true');
  document.documentElement.classList.add('menu-open');
});
dialog.querySelector('.menu-dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('a')) dialog.close();
});
dialog.addEventListener('close', () => {
  trigger.setAttribute('aria-expanded','false');
  document.documentElement.classList.remove('menu-open');
  trigger.focus({ preventScroll:true });
});
document.querySelector('.newsletter').addEventListener('submit', event => {
  event.preventDefault();
  event.currentTarget.querySelector('[role=status]').innerHTML='The form is complete. Subscribe at the <a href="https://belgradearbor.rs/en">official site</a>.';
});
if (isHome) connectHome();
else connectSecondary(path);
if (location.hash) {
  requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
}
