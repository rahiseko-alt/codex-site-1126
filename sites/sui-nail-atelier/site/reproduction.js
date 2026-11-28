(() => {
  window.Shopify = { designMode:false, currency:{active:'JPY'} };
  window.routes = { predictive_search_url:'/search/suggest' };
  const fetchPage = window.fetch.bind(window);
  const basket = new Map();

  function cards() {
    return Array.from(document.querySelectorAll('product-card')).filter(card => card.querySelector('[data-quick-view-trigger]'));
  }

  function dataFor(card) {
    const title = card.querySelector('.product-card__title');
    const trigger = card.querySelector('[data-quick-view-trigger]');
    const img = card.querySelector('.product-card__image');
    return {
      slug:trigger.dataset.productHandle,
      title:title.textContent.trim(),
      image:(img.getAttribute('data-srcset') || img.getAttribute('src')).split(' ')[0],
    };
  }

  function escapeHtml(text) {
    const span = document.createElement('span');
    span.textContent = text;
    return span.innerHTML;
  }

  function search(query) {
    return cards().map(dataFor).filter(product => product.title.includes(query));
  }

  window.fetch = async (resource, options) => {
    const url = new URL(resource instanceof Request ? resource.url : resource, location.href);
    const method = (options?.method || (resource instanceof Request ? resource.method : 'GET')).toUpperCase();
    if (url.origin !== location.origin || !['GET','HEAD'].includes(method)) return new Response(null,{status:405});
    if (url.pathname === '/cart.js') return Response.json({item_count:0, items:[], total_price:0});
    if (url.pathname === '/search/suggest') {
      const list = search(url.searchParams.get('q') || '');
      return new Response('<div class="shopify-section"><ul>' + list.map(product =>
        '<li><a href="#' + product.slug + '">' + escapeHtml(product.title) + '</a></li>').join('') +
        '</ul>' + (list.length ? '' : '<p>該当する商品はありません。</p>') + '</div>');
    }
    if (url.searchParams.get('view') === 'quick-view-partial') {
      const result = cards().map(dataFor).find(product => url.pathname.endsWith('/' + product.slug));
      if (result) {
        return new Response('<section data-quick-view-content class="page-width color-scheme-1 gradient p-8">' +
          '<button type="button" data-quick-view-close class="button button--secondary">閉じる</button>' +
          '<h2 class="text-2xl mb-4">' + escapeHtml(result.title) + '</h2><img style="width:min(320px,100%);height:auto" alt="" src="' + result.image + '">' +
          '<p>商品を手に取るイメージのデモです。</p></section>');
      }
    }
    return fetchPage(resource,options);
  };

  document.addEventListener('DOMContentLoaded', () => {
    for (const card of cards()) card.id = dataFor(card).slug;
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const product = document.getElementById(link.hash.slice(1));
    const trigger = product?.querySelector('[data-quick-view-trigger]');
    if (!trigger) return;
    event.preventDefault();
    document.querySelector('[data-search-close]')?.click();
    trigger.click();
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const {pathname} = new URL(form.action,location.href);
    if (!['/localization','/search','/contact','/cart/add'].includes(pathname)) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    if (pathname === '/localization') {
      location.assign('/booking/');
      return;
    }
    if (pathname === '/contact') {
      const output = form.querySelector('[role="status"]') || document.createElement('p');
      output.setAttribute('role','status');
      output.textContent = '入力内容を確認しました。メールは送信されません。';
      form.append(output);
      form.reset();
      return;
    }
    if (pathname === '/search') {
      const result = search(new FormData(form).get('q')?.trim() || '')[0];
      if (result) document.querySelector('#'+result.slug+' [data-quick-view-trigger]')?.click();
      return;
    }

    const card = form.closest('product-card');
    const drawer = document.querySelector('cart-drawer');
    if (!card || !drawer) return;
    const product = dataFor(card);
    basket.set(product.title,(basket.get(product.title) || 0) + 1);
    const content = drawer.querySelector('[data-cart-drawer-content]');
    const items = document.createElement('ul');
    items.className = 'px-8 py-6';
    for (const [label, quantity] of basket) {
      const row = document.createElement('li');
      row.textContent = label + ' × ' + quantity;
      items.append(row);
    }
    const caption = document.createElement('p');
    caption.className = 'px-8';
    caption.textContent = '商品選択のデモです。注文は行われません。';
    content.replaceChildren(items,caption);
    drawer.show(event.submitter);
  }, {capture:true});
})();
