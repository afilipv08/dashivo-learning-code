function createLearningProgress(courses, getStorage = () => window.localStorage) {
  const key = 'dashivo-learning-progress-v1';
  const tracked = new Map(courses.filter(course => ['pandas', 'algoritmi'].includes(course.id)).map(course => [course.id,
    course.lessons.filter(lesson => lesson.countsForProgress === true).map(lesson => lesson.id)]));
  const empty = () => new Map([...tracked].map(([id]) => [id, new Set()]));
  let completed = empty();
  let warning = null;
  let incompatible = false;

  function load() {
    let raw;
    try { raw = getStorage().getItem(key); }
    catch { warning = 'session'; return; }
    if (raw === null) { completed = empty(); warning = null; incompatible = false; return; }
    let data;
    try {
      data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid snapshot');
    } catch { completed = empty(); warning = 'invalid'; incompatible = false; return; }
    if (data.version !== 1) { completed = empty(); warning = 'incompatible'; incompatible = true; return; }
    if (!data.completed || typeof data.completed !== 'object' || Array.isArray(data.completed)) {
      completed = empty(); warning = 'invalid'; incompatible = false; return;
    }
    const next = empty();
    let invalid = false;
    for (const [courseId, ids] of tracked) {
      const saved = data.completed[courseId];
      if (saved === undefined) continue;
      if (!Array.isArray(saved)) { invalid = true; continue; }
      for (const id of saved) {
        if (typeof id === 'string' && ids.includes(id)) next.get(courseId).add(id);
        else invalid = true;
      }
    }
    completed = next;
    incompatible = false;
    warning = invalid ? 'invalid' : null;
  }

  function isTracked(courseId, lessonId) { return tracked.get(courseId)?.includes(lessonId) || false; }
  function isComplete(courseId, lessonId) { return isTracked(courseId, lessonId) && completed.get(courseId).has(lessonId); }
  function setCompleted(courseId, lessonId, done) {
    if (!isTracked(courseId, lessonId) || typeof done !== 'boolean') return false;
    const set = completed.get(courseId);
    if (done) set.add(lessonId); else set.delete(lessonId);
    if (incompatible) { warning = 'incompatible'; return true; }
    const snapshot = { version: 1, completed: Object.fromEntries([...tracked].map(([id, ids]) =>
      [id, ids.filter(lessonId => completed.get(id).has(lessonId))])) };
    try { getStorage().setItem(key, JSON.stringify(snapshot)); warning = null; }
    catch { warning = 'session'; }
    return true;
  }
  function stats(courseId = null) {
    const ids = courseId === null ? [...tracked.keys()] : tracked.has(courseId) ? [courseId] : [];
    const total = ids.reduce((sum, id) => sum + tracked.get(id).length, 0);
    const done = ids.reduce((sum, id) => sum + completed.get(id).size, 0);
    return { completed: done, total, percent: total ? Math.round(done * 100 / total) : 0 };
  }
  load();
  return { key, load, isTracked, isComplete, setCompleted, stats, warning: () => warning };
}
