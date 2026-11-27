const portal = document.querySelector('#diwan-portal');
const portalSection = document.querySelector('#workspace');
const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
let portalLoaded = false;
const pendingMessages = [];

portal.addEventListener('load', () => {
  portalLoaded = true;
  for (const message of pendingMessages.splice(0)) portal.contentWindow.postMessage(message, targetOrigin);
  sendToPortal({ type: 'diwan-demo-handoff', step: handoffStep });
});

window.addEventListener('message', (event) => {
  const trustedOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  if (event.source !== portal.contentWindow || event.origin !== trustedOrigin) return;
  if (event.data?.type === 'diwan-demo-page') portal.dataset.calendarView = String(event.data.view === 'calendar');
});

function sendToPortal(message) {
  if (portalLoaded) portal.contentWindow.postMessage(message, targetOrigin);
  else pendingMessages.push(message);
}

function openPortal(view, options = {}) {
  sendToPortal({ type: 'diwan-demo-view', view, ...options });
  portalSection.scrollIntoView({ block: 'start' });
  portal.focus({ preventScroll: true });
}

const book = document.querySelector('.diwan-notebook');
const bookToggle = book.querySelector('.book-hit');
const bookPageHit = book.querySelector('.book-page-hit');
const bookControls = book.querySelector('.book-controls');
const bookHint = book.querySelector('.book-instruction');
const bookScreen = book.querySelector('[data-book-screen]');
const bookObject = book.querySelector('.book-object');
const bookRight = book.querySelector('.book-right');
const bookLeft = book.querySelector('.book-cover-back');
const bookOpenView = book.querySelector('[data-book-open-view]');
const bookPages = [
  { view: 'overview', label: 'Overview', kicker: 'The working day', title: 'See today at a glance.', copy: 'Tasks, upcoming meetings, and team availability share one overview.', example: ['Next commitment', 'Prepare delivery handoff'], caption: 'Sample Overview', alt: 'Diwan Overview with fictional tasks, meetings and team availability' },
  { view: 'calendar', label: 'Calendar', kicker: 'Planning ahead', title: 'Make time for the work.', copy: 'See deadlines and time away, check leave balances, and send a request.', example: ['Annual leave left', '12 days'], caption: 'Sample Calendar', alt: 'Diwan Calendar showing sample meetings, deadlines and leave' },
  { view: 'reports', label: 'Time reports', kicker: 'Team attendance', title: 'See the hours add up.', copy: 'Review worked hours across the team and export the monthly totals.', example: ['Export format', 'CSV'], caption: 'Sample team report', alt: 'Diwan Time reports showing fictional team hours and a CSV export button' },
];
const coverSheet = book.querySelector('.book-cover-sheet');
const reducedBookMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const bookImageLoads = new Map();
let bookPage = 0;
let turningBook = false;
let queuedBookStep = 0;
let pendingBookClose = null;
let mouseCloseTimer;
let mouseInsideBook = false;

function prepareBookImage(item) {
  if (!bookImageLoads.has(item.view)) {
    const image = new Image();
    image.src = 'client/hero-' + item.view + '.webp';
    bookImageLoads.set(item.view, image.decode().catch(() => {}));
  }
  return bookImageLoads.get(item.view);
}

function setBookOpen(open) {
  const nextState = String(open);
  if (book.dataset.open === nextState) return;
  book.dataset.open = nextState;
  if (!open) mouseInsideBook = false;
  bookToggle.setAttribute('aria-expanded', nextState);
  bookToggle.setAttribute('aria-label', open ? 'Close the Diwan notebook' : 'Open the Diwan notebook');
  bookRight.setAttribute('aria-hidden', String(!open));
  bookLeft.setAttribute('aria-hidden', String(!open));
  bookHint.setAttribute('aria-hidden', nextState);
  bookControls.setAttribute('aria-hidden', String(!open));
  bookControls.inert = !open;
  bookPageHit.hidden = !open;
  if (open) for (const item of bookPages) prepareBookImage(item);
}

function cloneBookPage(page, className) {
  const clone = page.cloneNode(true);
  clone.removeAttribute('id');
  clone.style.background = getComputedStyle(page).background;
  clone.classList.add(className);
  clone.setAttribute('aria-hidden', 'true');
  return clone;
}

function showBookPage(index) {
  bookPage = index;
  const item = bookPages[index];
  book.dataset.page = item.view;
  book.querySelector('[data-book-view]').textContent = item.label;
  book.querySelector('[data-book-kicker]').textContent = item.kicker;
  book.querySelector('[data-book-title]').textContent = item.title;
  book.querySelector('[data-book-copy]').textContent = item.copy;
  book.querySelector('[data-book-example-label]').textContent = item.example[0];
  book.querySelector('[data-book-example-value]').textContent = item.example[1];
  book.querySelector('[data-book-caption]').textContent = item.caption;
  book.querySelector('[data-book-position]').textContent = (index + 1) + ' / ' + bookPages.length;
  bookOpenView.firstChild.textContent = 'Open ' + item.label + ' ';
  bookScreen.alt = item.alt;
  bookScreen.src = 'client/hero-' + item.view + '.webp';
}

async function animateBookTurn(index, step) {
  const forward = step > 0;
  const movingPage = forward ? bookRight : bookLeft;
  const receivingPage = forward ? bookLeft : bookRight;
  const oldPage = cloneBookPage(movingPage, 'book-turn-front');
  const stationary = cloneBookPage(receivingPage, 'book-stationary-page');
  showBookPage(index);
  const sheet = document.createElement('div');
  sheet.className = 'book-turning-sheet ' + (forward ? 'is-forward' : 'is-backward');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.append(oldPage, cloneBookPage(receivingPage, 'book-turn-back'));
  bookObject.append(stationary, sheet);
  try {
    await sheet.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + (forward ? -180 : 180) + 'deg)' }],
      { duration: 620, easing: 'cubic-bezier(.4,0,.27,1)', fill: 'forwards' },
    ).finished;
  } finally {
    sheet.remove();
    stationary.remove();
  }
}

async function turnBookPage(step) {
  if (book.dataset.open !== 'true' || pendingBookClose) return;
  if (turningBook) {
    queuedBookStep = step;
    return;
  }
  turningBook = true;
  const index = (bookPage + step + bookPages.length) % bookPages.length;
  try {
    await Promise.all([
      prepareBookImage(bookPages[index]),
      ...coverSheet.getAnimations().map((animation) => animation.finished.catch(() => {})),
    ]);
    if (pendingBookClose || book.dataset.open !== 'true') return;
    if (reducedBookMotion.matches) showBookPage(index);
    else await animateBookTurn(index, step);
  } finally {
    turningBook = false;
    const nextStep = queuedBookStep;
    queuedBookStep = 0;
    if (pendingBookClose) {
      const request = pendingBookClose;
      pendingBookClose = null;
      closeBook(request.restoreFocus);
    } else if (nextStep) {
      void turnBookPage(nextStep);
    }
  }
}

function closeBook(restoreFocus = false, pointer = false) {
  window.clearTimeout(mouseCloseTimer);
  mouseCloseTimer = undefined;
  queuedBookStep = 0;
  if (turningBook) {
    pendingBookClose = { restoreFocus: restoreFocus || pendingBookClose?.restoreFocus, pointer: pointer && (pendingBookClose?.pointer ?? true) };
    return;
  }
  if (restoreFocus) bookToggle.focus({ preventScroll: true });
  setBookOpen(false);
}

function scheduleMouseClose() {
  if (mouseCloseTimer !== undefined || pendingBookClose) return;
  mouseCloseTimer = window.setTimeout(() => {
    mouseCloseTimer = undefined;
    const restoreFocus = book.contains(document.activeElement) && document.activeElement !== bookToggle;
    closeBook(restoreFocus, true);
  }, reducedBookMotion.matches ? 0 : 120);
}

bookToggle.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse' && event.buttons === 0) {
    mouseInsideBook = true;
    setBookOpen(true);
  }
});
window.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || book.dataset.open !== 'true') return;
  const { left, right, top, bottom } = book.getBoundingClientRect();
  const inside = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
  if (inside) {
    mouseInsideBook = true;
    window.clearTimeout(mouseCloseTimer);
    mouseCloseTimer = undefined;
    if (pendingBookClose?.pointer) pendingBookClose = null;
  } else if (mouseInsideBook) {
    scheduleMouseClose();
  }
}, { passive: true });
document.documentElement.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse' && mouseInsideBook && book.dataset.open === 'true') scheduleMouseClose();
});
bookToggle.addEventListener('click', () => {
  if (book.dataset.open === 'true') closeBook(true);
  else setBookOpen(true);
});
book.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && book.dataset.open === 'true') {
    event.preventDefault();
    closeBook(true);
  }
});
book.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !book.contains(event.relatedTarget)) closeBook();
});
for (const button of book.querySelectorAll('[data-book-step]')) {
  button.addEventListener('click', () => turnBookPage(Number(button.dataset.bookStep)));
}
bookPageHit.addEventListener('click', () => turnBookPage(1));
book.querySelector('[data-book-close]').addEventListener('click', () => closeBook(true));
bookOpenView.addEventListener('click', () => {
  closeBook();
  openPortal(bookPages[bookPage].view);
});
for (const link of document.querySelectorAll('[data-open-diwan-view]')) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    openPortal(link.dataset.openDiwanView);
  });
}
const handoff = document.querySelector('.diwan-story');
const handoffNext = handoff.querySelector('[data-handoff-next]');
const handoffView = handoff.querySelector('[data-handoff-view]');
const handoffReset = handoff.querySelector('[data-handoff-reset]');
const handoffStates = [
  { status: 'Draft', description: 'Try assigning the request to Maya. The task will appear in the workspace below.', action: 'Assign to Maya' },
  { status: 'Assigned', description: 'Maya owns the task, and the deadline stays with it.', action: 'Submit for review' },
  { status: 'In review', description: 'Maya has submitted the work. Omar can approve it or request edits.', action: 'Approve task' },
  { status: 'Approved', description: 'Omar approved the work. The task is now in Done.', action: '' },
];
let handoffStep = 0;

function showHandoff(step) {
  handoffStep = step;
  const state = handoffStates[step];
  handoff.dataset.step = String(step);
  handoff.querySelector('[data-handoff-status]').textContent = state.status;
  handoff.querySelector('[data-handoff-description]').textContent = state.description;
  handoffNext.firstChild.textContent = state.action + ' ';
  handoffView.hidden = handoffReset.hidden = step === 0;
  if (!state.action && document.activeElement === handoffNext) handoffView.focus({ preventScroll: true });
  handoffNext.hidden = !state.action;
  for (const item of handoff.querySelectorAll('[data-handoff-stage]')) {
    const index = Number(item.dataset.handoffStage);
    item.classList.toggle('is-reached', index <= step);
    if (index === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  }
  sendToPortal({ type: 'diwan-demo-handoff', step });
}
handoffNext.addEventListener('click', () => {
  if (handoffStep < handoffStates.length - 1) showHandoff(handoffStep + 1);
});
handoffReset.addEventListener('click', () => {
  showHandoff(0);
  handoffNext.focus({ preventScroll: true });
});
handoffView.addEventListener('click', () => openPortal('tasks', { handoff: true }));

const mobileStudio = document.querySelector('.diwan-mobile-studio');
const mobilePortal = document.querySelector('#diwan-mobile-portal');
const sendMobileAlert = mobileStudio.querySelector('[data-mobile-send]');
const mobileStatus = mobileStudio.querySelector('[data-mobile-status]');
const mobileStory = mobileStudio.querySelector('.mobile-view-story');
const desktopDelivery = mobileStudio.querySelector('.mobile-desktop-delivery');
const mobileDelivery = mobileStudio.querySelector('.mobile-device-delivery');
const mobileArrival = mobileDelivery.querySelector('button');
const mobileViews = {
  notifications: {
    title: 'Go straight to the assignment.',
    description: 'Tap an Inbox item to open its brief, deadline, and next action. Try sending Maya a sample alert from a desktop assignment.'
  },
  overview: {
    title: 'Clock in from your phone.',
    description: 'Start your shift or manage a break from Your workday. Diwan updates the same attendance record as Gnomon.',
    focusWorkday: true
  },
  calendar: {
    title: 'Plan around the team.',
    description: 'See meetings, deadlines, and approved leave. Open a date to see what’s happening or request time away.'
  }
};
let mobilePortalLoaded = false;
const pendingMobileMessages = [];

mobilePortal.addEventListener('load', () => {
  mobilePortalLoaded = true;
  for (const message of pendingMobileMessages.splice(0)) sendToMobile(message);
});
function sendToMobile(message) {
  if (mobilePortalLoaded) mobilePortal.contentWindow.postMessage(message, targetOrigin);
  else pendingMobileMessages.push(message);
}

function chooseMobileView(view) {
  const story = mobileViews[view];
  for (const button of mobileStudio.querySelectorAll('[data-mobile-view]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mobileView === view));
  }
  mobileStory.querySelector('h3').textContent = story.title;
  mobileStory.querySelector('p').textContent = story.description;
  mobileStudio.querySelector('.mobile-notification-flow').hidden = view !== 'notifications';
  mobileDelivery.hidden = true;
  sendToMobile({ type: 'diwan-demo-view', view, focusWorkday: story.focusWorkday });
}

for (const button of mobileStudio.querySelectorAll('[data-mobile-view]')) {
  button.addEventListener('click', () => chooseMobileView(button.dataset.mobileView));
}

sendMobileAlert.addEventListener('click', () => {
  chooseMobileView('notifications');
  const delivery = { type: 'diwan-demo-assign' };
  sendToPortal(delivery);
  sendToMobile({ ...delivery, showInInbox: true });
  desktopDelivery.hidden = false;
  mobileDelivery.hidden = false;
  sendMobileAlert.firstChild.textContent = 'Replay sample alert ';
  mobileStatus.textContent = 'The sample assignment alert appeared on desktop and phone.';
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    desktopDelivery.querySelector('button').animate(
      [{ opacity: .3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 300, easing: 'ease-out' }
    );
    for (const animation of mobileArrival.getAnimations()) animation.cancel();
    mobileArrival.animate(
      [{ opacity: 0, transform: 'translateY(-15px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 380, delay: 180, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
  }
  if (window.matchMedia('(max-width: 780px)').matches) {
    mobileArrival.focus({ preventScroll: true });
    mobileArrival.scrollIntoView({ block: 'nearest' });
  }
});

mobileArrival.addEventListener('click', () => {
  mobileDelivery.hidden = true;
  sendToMobile({ type: 'diwan-demo-view', view: 'notifications', openSampleAlert: true });
  mobilePortal.focus({ preventScroll: true });
  mobileStatus.textContent = 'The sample assignment is open in the mobile workspace.';
});

desktopDelivery.querySelector('button').addEventListener('click', () => {
  openPortal('notifications', { openSampleAlert: true });
});
