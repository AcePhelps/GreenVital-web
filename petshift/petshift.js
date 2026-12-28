(() => {
  const one = (q) => document.querySelector(q);
  const menu = one('.gv-menu');
  const nav = one('#nav');
  const story = one('#screens');
  const screen = one('#screen');
  const imageDialog = one('.gv-zoom');
  const invite = one('.gv-invite');
  const choices = [...document.querySelectorAll('[data-shot]')];
  const roles = [...document.querySelectorAll('.gv-toggle button')];
  const shots = {
    home: ['parent-home', 'Parent Home. Jamie marked Maple’s breakfast and morning walk complete.'],
    plan: ['stay-plan', 'Maple’s stay plan with meal and walk instructions.'],
    report: ['reports', 'Maple’s family can read Jamie’s notes and review the six care activities.'],
    today: ['sitter-today', 'Sitter Today. Fresh water is next for Maple, followed by backyard play and dinner.']
  };
  const views = {
    parent: {
      title: 'A peek into Maple’s day',
      intro: 'See what Jamie checked off for Maple, what’s coming up and how the day ended.',
      options: [['home','Follow today’s care'],['plan','Review the stay plan'],['report','Read the daily report']]
    },
    sitter: {
      title: 'What’s next for Maple?',
      intro: 'As Maple’s sitter, Jamie can check the routine, mark each task done and share a report with the family.',
      options: [['today','Check the care list'],['home','See the parent’s view'],['report','See the report they get']]
    }
  };
  const compact = matchMedia('(max-width: 720px)');
  const toggleMenu = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  };
  menu.addEventListener('click', (event) => {
    const open = !nav.classList.contains('is-open');
    toggleMenu(open);
    if (open && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  one('.gv-header').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleMenu(false);
  });
  function showShot(key) {
    const [path, description] = shots[key];
    choices.forEach(button => button.setAttribute('aria-pressed', String(key === button.dataset.shot)));
    screen.src = 'assets/petshift-' + path + '-513.png';
    screen.alt = description;
    one('#screen-status').textContent = description;
  }
  function showRole(role) {
    const view = views[role];
    roles.forEach(button => button.setAttribute('aria-pressed', String(role === button.dataset.role)));
    one('#view-head').textContent = view.title;
    one('#view-intro').textContent = view.intro;
    choices.forEach((button, i) => {
      button.dataset.shot = view.options[i][0];
      button.querySelector('span').textContent = view.options[i][1];
    });
    showShot(view.options[0][0]);
  }
  choices.forEach(button => button.addEventListener('click', () => {
    showShot(button.dataset.shot);
    if (compact.matches) one('.gv-device-area').scrollIntoView({block:'nearest'});
  }));
  roles.forEach(button => button.addEventListener('click', () => showRole(button.dataset.role)));
  function routeRole() {
    const role = roles.find(b => '#' + b.id === location.hash);
    if (role) {
      showRole(role.dataset.role);
      story.scrollIntoView({block:'start'});
    }
    if (location.hash === '#safety') one('#safety').open = true;
  }
  window.addEventListener('hashchange',routeRole);
  for (const a of nav.querySelectorAll('[data-role]')) {
    a.addEventListener('click',e => {
      e.preventDefault();
      if (location.hash !== a.hash) history.pushState(null,'',a.hash);
      routeRole();
      one(a.hash).focus({preventScroll:true});
    });
  }
  function zoom() {
    const large = imageDialog.querySelector('img');
    large.src = screen.src;
    large.alt = screen.alt;
    imageDialog.showModal();
    imageDialog.scrollTop = 0;
  }
  one('.gv-phone').addEventListener('click', zoom);
  one('[data-walk]').addEventListener('click', e => {
    e.preventDefault();
    showRole('parent');
    zoom();
  });
  for (const el of document.querySelectorAll('[data-invite]')) {
    el.addEventListener('click', e => {
      e.preventDefault();
      invite.showModal();
    });
  }
  for (const dialog of [imageDialog,invite]) {
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  }
  routeRole();
})();
