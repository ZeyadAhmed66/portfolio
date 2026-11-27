(() => {
  const now = Date.now();
  const hour = 3600000;
  const at = (offset) => new Date(now + offset * hour).toISOString();
  const dateKey = (offset = 0) => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(now + offset * hour));
  const localKey = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const currentDate = new Date(now);
  const isWeekday = (date) => date.getDay() !== 0 && date.getDay() !== 6;
  const calendarDate = (day, time = 11, monthOffset = 0) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + monthOffset, day, time);
    const month = date.getMonth();
    while (!isWeekday(date)) date.setDate(date.getDate() + 1);
    if (date.getMonth() !== month) {
      do date.setDate(date.getDate() - 1); while (!isWeekday(date));
    }
    return date;
  };
  const user = (id, name, team) => ({
    id, name, team, role: 'employee', email: name.toLowerCase().replaceAll(' ', '.') + '@example.test',
  });
  const users = [
    user(1, 'Maya Chen', 'Delivery'),
    user(2, 'Omar Hassan', 'Delivery'),
    user(3, 'Nour Ali', 'Quality'),
    user(4, 'Emma Lewis', 'Operations'),
  ];
  const me = { ...users[0], can_view_reports: true };
  let nextId = 100;
  const findUser = (id) => users.find((person) => person.id === Number(id)) || me;
  const newId = () => ++nextId;
  const step = (title, done = false) => ({ id: newId(), title, done });
  const makeTask = (id, title, fields = {}) => {
    const {
      creator_id = me.id, assignee_id = me.id, subtasks = [],
      description = '', status = 'open', deadline = null, ...rest
    } = fields;
    const creator = findUser(creator_id);
    const assignee = findUser(assignee_id);
    return {
      id, title, description, status, deadline, creator_id: creator.id, creator_name: creator.name,
      assignee_id: assignee.id, assignee_name: assignee.name, kind: 'assigned', priority: 'normal',
      created_at: at(-48), updated_at: at(-2), completed_at: status === 'done' ? at(-2) : null,
      client: 'Northstar Studio', links: [], attachments: [], updates: [], dependencies: [],
      ...rest, subtasks: subtasks.map((item) => typeof item === 'string' ? step(item) : item),
    };
  };
  let tasks = [
    makeTask(11, 'Prepare delivery handoff', { creator_id: 2, status: 'in_progress', deadline: at(3), priority: 'high', description: 'Pull the delivery files and notes together for the next handoff.', subtasks: [step('Check source files', true), step('Collect review notes')] }),
    makeTask(12, 'Review the QA checklist', { assignee_id: 2, status: 'pending_review', deadline: at(24), description: 'Confirm the checklist covers the localized assets and formatting before delivery.' }),
    makeTask(13, 'Organize reference files', { kind: 'personal', deadline: at(45), description: 'Collect the source brief and approved reference files in one place.' }),
    makeTask(14, 'Confirm the launch brief', { kind: 'personal', status: 'done', description: 'Review the deliverables and agree who owns the next step.' }),
  ];
  const calendarDeadlines = [
    [3, 'Check the project glossary', 2],
    [7, 'Confirm the delivery schedule', 4],
    [10, 'Collect reviewer notes', 3],
    [14, 'Review the first delivery batch', 2],
    [18, 'Verify the revised captions', 3],
    [21, 'Prepare the client update', 4],
    [25, 'Sign off the release checklist', 2],
    [28, 'Send the final delivery files', 3],
  ];
  for (const [day, title, person] of calendarDeadlines) {
    const deadline = calendarDate(day, 15);
    tasks.push(makeTask(newId(), title, {
      creator_id: person,
      deadline: deadline.toISOString(),
      status: deadline.getTime() <= now ? 'done' : 'open',
      priority: day === 25 ? 'high' : 'normal',
    }));
  }
  const projectTasks = [
    makeTask(21, 'Prepare the launch handoff', { deadline: at(48), priority: 'high', description: 'Bundle the reviewed files for the delivery team.', subtasks: [step('Package the approved assets')], dependencies: [{ id: 22, task_id: 22, depends_on_task_id: 22, title: 'Review launch assets', status: 'in_progress' }] }),
    makeTask(22, 'Review launch assets', { assignee_id: 3, deadline: at(24), status: 'in_progress', description: 'Check that each caption and asset matches the brief.' }),
    makeTask(23, 'Check mobile formatting', { assignee_id: 2, deadline: at(25), status: 'pending_review' }),
    makeTask(24, 'Agree the launch scope', { assignee_id: 4, status: 'done' }),
  ];
  const groups = [{ id: 1, title: 'Website launch', description: 'Coordinate localization and QA for a fictional product launch.', owner_id: me.id, owner_name: me.name, created_at: at(-72), deadline: at(72), approved_at: null, parts: projectTasks }];
  let ideas = [
    { id: 31, title: 'A reusable handoff checklist', notes: 'Collect the review checks every team repeats.', stage: 'exploring', priority: 'high', updated_at: at(-18), created_at: at(-24) },
    { id: 32, title: 'Record a three-minute onboarding walkthrough', notes: 'Show where tasks, calendar, and updates are kept.', stage: 'captured', priority: 'normal', updated_at: at(-40), created_at: at(-40) },
  ];
  const events = [
    { id: 41, title: 'Launch handoff', body: 'Agree who owns the final review and the delivery.', description: 'Agree who owns the final review and the delivery.', kind: 'meeting', event_date: at(4), created_at: at(-21), created_by: 2, creator_name: 'Omar Hassan' },
    { id: 42, title: 'Use the shared delivery checklist', body: 'Keep the approved checklist with your project so everyone reviews the same version.', description: 'Keep the approved checklist with your project so everyone reviews the same version.', kind: 'decision', event_date: null, created_at: at(-24), created_by: 4, creator_name: 'Emma Lewis' },
  ];
  for (const [day, title, body, person] of [
    [5, 'Delivery team check-in', 'Review the week’s deadlines and agree who owns each handoff.', 2],
    [11, 'QA and localization sync', 'Review language and formatting changes with the quality team.', 3],
    [17, 'Launch readiness review', 'Confirm the checklist and what still needs approval.', 4],
    [23, 'Project retro', 'Capture what worked and what the next project should do differently.', 2],
  ]) {
    events.push({
      id: newId(), title, body, description: body, kind: 'meeting',
      event_date: calendarDate(day, 11).toISOString(),
      created_at: at(-48), created_by: person, creator_name: findUser(person).name,
    });
  }
  let notifications = [
    { id: 51, message: 'Omar assigned you “Prepare delivery handoff”.', kind: 'task', target_id: 11, created_at: at(-1), read_at: null },
    { id: 52, message: 'Launch handoff meeting was added to the calendar.', kind: 'event', target_id: 41, created_at: at(-20), read_at: null },
  ];
  const completedShifts = [];
  for (let daysBack = 1; daysBack <= 12; daysBack += 1) {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - daysBack);
    start.setHours(9, 0, 0, 0);
    if (isWeekday(start)) {
      completedShifts.push({ id: newId(), user: me.id, start: start.getTime(), end: start.getTime() + 8 * hour });
    }
  }
  const workday = {
    view: me.id,
    users: users.map((person) => ({ ...person, annual: 18, used: 6, balance: 12, role: 'Employee' })),
    shifts: [...completedShifts, { id: 61, user: 2, start: now - 2 * hour, end: null }, { id: 62, user: 4, start: now - 3 * hour, end: null }],
    breaks: [{ id: 63, user: 4, day: dateKey(), announced: now - hour, start: now - 0.12 * hour, end: now + 0.3 * hour }],
    reviewers: ['Omar Hassan'],
    canReviewLeave: true,
    leaveBalances: {
      [currentDate.getFullYear()]: [
        { type: 'Annual leave', configured: true, remaining: 12 },
        { type: 'Casual leave', configured: true, remaining: 4 },
      ],
    },
    leaves: [
      { id: 64, user: 3, start: dateKey(-2), end: dateKey(2), type: 'Annual leave', status: 'approved' },
      { id: 65, user: me.id, start: localKey(calendarDate(9)), end: localKey(calendarDate(9)), type: 'Annual leave', status: 'approved' },
      { id: 66, user: me.id, start: localKey(calendarDate(16)), end: localKey(calendarDate(16)), type: 'Casual leave', status: 'pending' },
      { id: 67, user: me.id, start: localKey(calendarDate(20, 11, -1)), end: localKey(calendarDate(20, 11, -1)), type: 'Annual leave', status: 'declined' },
      { id: 68, user: 4, start: localKey(calendarDate(19)), end: localKey(calendarDate(20)), type: 'Annual leave', status: 'approved' },
      { id: 69, user: 2, start: localKey(calendarDate(12)), end: localKey(calendarDate(13)), type: 'Casual leave', status: 'approved' },
      { id: 70, user: 3, start: localKey(calendarDate(26)), end: localKey(calendarDate(26)), type: 'Annual leave', status: 'pending', approvable: true },
    ],
  };
  const teamReportShifts = [];
  for (const [person, offset] of [[2, 0], [3, 1], [4, 2]]) {
    for (const day of [3, 5, 9, 12, 16, 19, 23]) {
      const start = calendarDate(day, 9 + (offset === 2 ? 1 : 0)).getTime();
      const end = start + (8 - offset * 0.25) * hour;
      if (end <= now) teamReportShifts.push({ id: newId(), user: person, start, end });
    }
  }
  const catalog = [{ id: 71, kind: 'client', name: 'Northstar Studio' }, { id: 72, kind: 'resource', name: 'Delivery team' }];
  const discussions = new Map([[1, [{ id: 81, body: 'Please add final review notes to your card before handing it off.', user_id: 2, author_name: 'Omar Hassan', created_at: at(-8) }]]]);
  function projectView() {
    return groups.map((group) => ({
      ...group, parts: group.parts.map((item) => ({ ...item, task_id: item.id })),
    }));
  }
  const copy = (value) => structuredClone(value);
  function taskById(id) {
    const task = [...tasks, ...groups.flatMap((g) => g.parts)].find((item) => item.id === Number(id));
    if (!task) throw new Error('This sample task was not found.');
    return task;
  }
  function setTaskStatus(task, status) {
    if (status === 'done' && task.dependencies.some((dep) => taskById(dep.task_id || dep.depends_on_task_id).status !== 'done')) {
      throw new Error('Finish the blocking card before submitting this work.');
    }
    task.status = status === 'done' && task.kind === 'assigned' ? 'pending_review' : status;
    task.completed_at = task.status === 'done' ? at(0) : null;
    task.updated_at = at(0);
    task.updates.push({ id: newId(), kind: 'status', status: task.status, created_at: at(0), user_name: me.name });
  }
  function sampleAlert(send) {
    if (!send) {
      tasks = tasks.filter((task) => task.id !== 90);
      notifications = notifications.filter((item) => item.id !== 90);
      return;
    }
    if (tasks.some((task) => task.id === 90)) return;
    tasks.unshift(makeTask(90, 'Review launch files', { creator_id: 2, priority: 'high', deadline: at(24), created_at: at(0), description: 'Check the localized files before delivery.' }));
    notifications.unshift({ id: 90, kind: 'task', target_id: 90, message: 'Omar assigned you “Review launch files”.', created_at: at(0), read_at: null });
  }
  function sampleHandoff(step) {
    if (step === 0) {
      tasks = tasks.filter((task) => task.id !== 91);
      return;
    }
    const status = ['open', 'open', 'pending_review', 'done'][step];
    let task = tasks.find((item) => item.id === 91);
    if (!task) {
      const deadline = new Date(now);
      deadline.setDate(deadline.getDate() + 1);
      deadline.setHours(15, 0, 0, 0);
      task = makeTask(91, 'Check the localized launch files', {
        creator_id: 2, priority: 'high', deadline: deadline.toISOString(),
        created_at: at(0), description: 'Check the localized launch files before tomorrow’s handoff. Omar will review the work.',
      });
      tasks.unshift(task);
    }
    if (task.status === status) return;
    task.status = status;
    task.completed_at = status === 'done' ? at(0) : null;
    task.updated_at = at(0);
    task.updates.push({ id: newId(), kind: 'status', status, created_at: at(0), user_name: status === 'done' ? 'Omar Hassan' : me.name });
  }
  async function request(path, method = 'GET', body = {}) {
    const [route] = path.split('?');
    const parts = route.split('/').slice(1);
    if (method === 'GET') {
      const views = {
        '/me': { user: me, csrf: 'fictional-local-demo' },
        '/users': users, '/catalog': catalog, '/tasks': tasks, '/groups': projectView(),
        '/ideas': ideas, '/events': events, '/notifications': notifications,
        '/gnomon/state': workday,
        '/gnomon/reports': {
          ...workday,
          reportScope: 'demo-team',
          shifts: [...workday.shifts, ...teamReportShifts],
        },
        '/push/config': { configured: false }, '/bootstrap-status': { initialized: true },
      };
      if (Object.hasOwn(views, route)) return copy(views[route]);
      if (parts[0] === 'groups' && parts[2] === 'cards' && parts[3]) return copy(taskById(parts[3]));
      if (parts[0] === 'groups' && parts[2] === 'discussion') return copy(discussions.get(Number(parts[1])) || []);
    }
    if (method === 'POST' && ['/notifications/sync', '/logout'].includes(route)) return {};
    if (method === 'PATCH' && (route === '/notifications/read' || /^\/notifications\/\d+$/.test(route))) {
      const selectedId = Number(body.id || parts[1]) || null;
      for (const item of notifications) if (!selectedId || item.id === selectedId) item.read_at = at(0);
      return {};
    }
    if (parts[0] === 'tasks') {
      if (method === 'POST' && !parts[1]) {
        const task = makeTask(newId(), body.title, { ...body, assignee_id: body.kind === 'personal' ? me.id : body.assignee_id });
        tasks.unshift(task);
        return copy(task);
      }
      const task = taskById(parts[1]);
      if (method === 'PATCH' && parts[2] === 'details') {
        Object.assign(task, makeTask(task.id, body.title, { ...task, ...body, subtasks: task.subtasks }));
        return copy(task);
      }
      if (method === 'PATCH' && !parts[2]) { setTaskStatus(task, body.status); return copy(task); }
      if (method === 'POST' && parts[2] === 'review') {
        task.status = body.decision === 'accept' ? 'done' : 'edits_requested';
        task.completed_at = task.status === 'done' ? at(0) : null;
        return copy(task);
      }
      if (method === 'POST' && parts[2] === 'updates') {
        task.updates.push({ id: newId(), kind: 'comment', body: body.body, user_name: me.name, created_at: at(0) });
        return {};
      }
      if (method === 'POST' && parts[2] === 'subtasks') { task.subtasks.push(step(body.title)); return {}; }
      if (method === 'DELETE' && !parts[2]) { tasks = tasks.filter((item) => item !== task); return {}; }
    }
    if (parts[0] === 'subtasks' && method === 'PATCH') {
      const item = [...tasks, ...groups.flatMap((g) => g.parts)].flatMap((task) => task.subtasks).find((s) => s.id === Number(parts[1]));
      if (item) item.done = Boolean(body.done);
      return {};
    }
    if (parts[0] === 'ideas') {
      const idea = ideas.find((item) => item.id === Number(parts[1]));
      if (method === 'POST' && !parts[1]) {
        ideas.unshift({ ...body, id: newId(), created_at: at(0), updated_at: at(0) });
        return {};
      }
      if (idea && method === 'PATCH') { Object.assign(idea, body, { updated_at: at(0) }); return {}; }
      if (idea && method === 'POST' && parts[2] === 'convert') {
        const task = makeTask(newId(), idea.title, { kind: 'personal', description: idea.notes, priority: idea.priority });
        idea.converted_task_id = task.id;
        tasks.unshift(task);
        return copy(task);
      }
      if (idea && method === 'DELETE') { ideas = ideas.filter((item) => item !== idea); return {}; }
    }
    if (parts[0] === 'groups' && method === 'POST') {
      const group = groups.find((item) => item.id === Number(parts[1]));
      if (group && parts[2] === 'discussion') {
        discussions.get(group.id).push({ id: newId(), body: body.body, user_id: me.id, author_name: me.name, created_at: at(0) });
        return {};
      }
      if (group && parts[2] === 'approve') { group.approved_at = at(0); return {}; }
      if (group && parts[2] === 'cards' && !parts[3]) {
        const item = makeTask(newId(), body.title, { ...body, assignee_id: me.id });
        group.parts.push(item);
        return copy(item);
      }
    }
    if (parts[0] === 'gnomon' && method === 'POST') {
      const shift = workday.shifts.find((item) => item.user === me.id && item.end === null);
      if (parts[1] === 'clock') {
        if (shift) shift.end = Date.now();
        else workday.shifts.push({ id: newId(), user: me.id, start: Date.now(), end: null });
        return {};
      }
      if (parts[1] === 'break') {
        if (parts[2] === 'cancel') {
          const active = workday.breaks.find((record) => record.id === Number(body.id));
          if (active) active.end = Date.now();
        } else {
          workday.breaks.push({ id: newId(), user: me.id, announced: Date.now(), start: Date.now(), end: Date.now() + 0.25 * hour, day: dateKey() });
        }
        return {};
      }
      if (parts[1] === 'leave' && !parts[2]) {
        const { start, end, type } = body;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const validDay = (key) => /^\d{4}-\d{2}-\d{2}$/.test(key || '') &&
          Number.isFinite(new Date(key + 'T12:00:00').getTime()) && localKey(new Date(key + 'T12:00:00')) === key;
        if (!validDay(start) || !validDay(end) || start < localKey(tomorrow) || end < start) {
          throw new Error('Choose a valid range starting after today.');
        }
        if (!['Annual leave', 'Casual leave'].includes(type)) throw new Error('Choose a leave type.');
        const firstWorkday = new Date(start + 'T12:00:00');
        while (!isWeekday(firstWorkday)) firstWorkday.setDate(firstWorkday.getDate() + 1);
        if (localKey(firstWorkday) > end) throw new Error('Include at least one weekday in your request.');
        if (workday.leaves.some((leave) => leave.user === me.id && leave.status !== 'declined' && start <= leave.end && end >= leave.start)) {
          throw new Error('You already have a leave record in this date range.');
        }
        workday.leaves.unshift({ start, end, type, id: newId(), user: me.id, status: 'pending' });
        return { start: localKey(firstWorkday) };
      }
      if (parts[1] === 'leave' && parts[2] === 'decision') {
        const leave = workday.leaves.find((record) => record.id === Number(body.id) && record.approvable && record.status === 'pending');
        if (!leave || !['approved', 'declined'].includes(body.decision)) throw new Error('This sample request is no longer available for review.');
        leave.status = body.decision;
        leave.approvable = false;
        return { status: leave.status };
      }
    }
    throw new Error('This action is available in the live app. The portfolio demo only changes fictional records.');
  }
  window.DiwanDemo = { request, sampleAlert, sampleHandoff };
})();
