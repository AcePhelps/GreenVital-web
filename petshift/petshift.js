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
    home: ['owner', 'Maple’s breakfast and walk are complete. Playtime and dinner are still on the schedule.',
      'Jamie checked off breakfast and the morning walk. Next up for Maple is backyard play.'],
    photo: ['photo', 'Maple carrying a blue ball on the park path. Jamie shared the photo with the 9:23 AM walk.',
      'Tap a photo in the care list to see who shared it and when. You can save it to your phone.'],
    report: ['recap', 'Maple’s daily report shows four completed activities, the walk photo and Jamie’s note about dinner.',
      'All four activities are done. Jamie included a photo and a note about how Maple settled in after dinner.'],
    today: ['sitter', 'Breakfast and the morning walk are checked off. Backyard play is next at 1:30 PM, followed by dinner at 5:30 PM.',
      'See what’s next and check off care as you go. Tap the camera beside an activity to add a photo.'],
    plan: ['plan', 'Care plan preview with Maple’s feeding instructions, leash reminder and schedule for her next visit.',
      'Maple’s family left instructions for meals and walks, including where to find the food scoop.'],
    invitation: ['invitation', 'Alex invited Jamie to care for Maple on January 1. Jamie can review the care plan, accept or decline.',
      'Alex invited Jamie back for another visit. Jamie can see the hours and review the care plan before deciding.']
  };
  const views = {
    parent: {
      title: 'A peek into Maple’s day',
      options: [['home','Follow today’s care'],['photo','Open the walk photo'],['report','Read the daily report']]
    },
    sitter: {
      title: 'A day with Maple',
      options: [['today','Check the care list'],['invitation','Open a new invitation'],['plan','Review the care plan']]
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
    const [path, description, caption] = shots[key];
    choices.forEach(button => button.setAttribute('aria-pressed', String(key === button.dataset.shot)));
    screen.src = 'assets/maple-' + path + '.webp';
    one('#view-intro').textContent = caption;
    screen.alt = description;
    one('#screen-status').textContent = description;
  }
  function showRole(role) {
    const view = views[role];
    roles.forEach(button => button.setAttribute('aria-pressed', String(role === button.dataset.role)));
    one('#view-head').textContent = view.title;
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
  const full = one('.gv-full');
  function magnify(active) {
    full.setAttribute('aria-pressed',String(active));
    full.setAttribute('aria-label',active ? 'Zoom out of screenshot' : 'Zoom in on screenshot');
    imageDialog.scrollLeft = 0;
    imageDialog.scrollTop = 0;
  }
  full.addEventListener('click', () => magnify(full.getAttribute('aria-pressed') !== 'true'));
  function showLarge() {
    magnify(false);
    const choice = choices.find(button => button.getAttribute('aria-pressed') === 'true');
    imageDialog.querySelector('strong').textContent = choice.querySelector('span').textContent;
    const large = imageDialog.querySelector('img');
    large.src = screen.src;
    large.alt = screen.alt;
    imageDialog.scrollTop = 0;
  }
  function zoom() {
    showLarge();
    imageDialog.showModal();
  }
  function step(by) {
    const current = choices.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    showShot(choices[(current + by + choices.length) % choices.length].dataset.shot);
    showLarge();
  }
  imageDialog.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  imageDialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  one('.gv-phone').addEventListener('click', zoom);
  one('[data-walk]').addEventListener('click', e => {
    e.preventDefault();
    showRole('parent');
    showShot('photo');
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
