"use strict";

const telegram = window.Telegram?.WebApp;
const catalog = {
  design: ["Product (UX/UI) Design", "Разберите пользовательский сценарий", "Соберите прототип", "Проверьте его на пользователях"],
  ml: ["Classic ML 26F", "Опишите задачу и данные", "Подготовьте признаки", "Сравните метрики моделей"],
  python: ["Основы Python", "Создайте переменные и выведите их", "Обработайте список в цикле", "Вынесите вычисление в функцию"],
  startup: ["Startup course", "Опишите проблему клиента", "Сформулируйте гипотезу продукта", "Подготовьте план проверки"],
  analytics: ["Analytics", "Проверьте качество данных", "Сгруппируйте наблюдения", "Оформите выводы по графику"],
  media: ["Digital Marketing", "Опишите целевую аудиторию", "Составьте контент-план", "Выберите метрики кампании"],
};
Object.assign(catalog, {
  "graphic-design": ["Graphic Design x AI", "Собери визуальные референсы", "Создай варианты композиции", "Подготовь итоговый плакат"],
  touchdesigner: ["TouchDesigner | DAMN | ITAM", "Настрой сеть операторов", "Создай анимацию", "Собери интерактивную сцену"],
  gamedev: ["Gamedev курсы ITAM", "Придумай игровую механику", "Собери прототип", "Проведи плейтест"],
  ctf: ["MISIS CTF Club", "Разбери форматы заданий", "Изучи основы защиты данных", "Подготовь отчёт по упражнению"],
  flutter: ["Flutter", "Собери экран из виджетов", "Добавь навигацию", "Подготовь прототип приложения"],
  frontend: ["Frontend F26 ITAM", "Сверстай адаптивную страницу", "Добавь компоненты интерфейса", "Проверь доступность"],
});
const courseImages = {'graphic-design': ['11', 739, 236, 69], 'touchdesigner': ['15', 1112, 417, 54], 'ml': ['17', 605, 166, 48], 'analytics': ['19', 530, 131, 28], 'gamedev': ['21', 760, 253, 37], 'ctf': ['23', 591, 163, 66], 'flutter': ['25', 649, 182, 87], 'design': ['28', 1120, 450, 62], 'frontend': ['30', 746, 239, 67], 'stf': [null, 210, 64, 5, 117]};
function courseImage(id) {
  const image = courseImages[id];
  if (!image) return "";
  const [, width, left, top, diameter = 270] = image;
  const percent = number => number / diameter * 100;
  return `<span class="course-image"><img src="./course-images/${id}.jpg" alt="" loading="lazy" style="width:${percent(width)}%;left:-${percent(left)}%;top:-${percent(top)}%"></span>`;
}
const tabs = [
  ["home", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>', "Мои события"],
  ["courses", '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>', "Курсы"],
  ["clubs", '<circle cx="9" cy="7" r="3"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 4a3 3 0 0 1 0 6m2 5a4 4 0 0 1 3 4v2"/>', "Клубы"],
  ["events", '<path d="M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v5m-4 0h8"/>', "Мероприятия"],
];
const content = document.querySelector("main");
const status = document.querySelector("#status");
const navigation = document.querySelector("#navigation");
let profile;
let view = "events";
let selected = "python";
let pending = false;
let enrollmentConfirmed = "";
let recentCourse = "";
try { recentCourse = localStorage.getItem("campus.recentCourse") || ""; } catch {}
const history = [];
const events = {
  hack: ["Campus Hack 2026", "От идеи до прототипа с командой 3–5 человек", "19 дек · 10:00", "20 дек · 22:00", "Главный корпус", "Офлайн", "2026-12-19T10:00:00+03:00"],
  workshop: ["Дизайн интерфейсов", "Практический мастер-класс", "16 дек · 18:00", "16 дек · 19:30", "Аудитория 402", "Офлайн", "2026-12-16T18:00:00+03:00"],
  "design-class": ["UX/UI design. Занятие 9", "Практика проектирования интерфейсов", "15 дек · 16:15", "15 дек · 17:45", "Б-829", "Офлайн", "2026-12-15T16:15:00+03:00"],
};
const clubs = {
  hack: {
    name: "Клуб хакатонов", badge: "ХК",
    description: "Командные соревнования по программированию. Готовим к ITAM HACK, ЛЦТ, Цифровому прорыву.",
    categories: ["Разработка", "Бизнес"], summary: "7 курсов · 12 преподавателей",
    courses: [["Подготовка к ITAM HACK 2026", "4 недели", 0], ["Архитектура за 36 часов", "2 недели", 1]],
    teachers: [["Данила Орлов", "backend, архитектура"], ["Мария Соколова", "ML, командная динамика"]],
  },
  design: {
    name: "Дизайн-клуб", badge: "UI",
    description: "UX/UI, графдизайн, прототипирование. Проводим открытые лекции и ревью портфолио.",
    categories: ["Дизайн"], summary: "5 курсов · 8 преподавателей",
    courses: [["Основы UX/UI", "8 недель", 0, "design"], ["Графический дизайн", "6 недель", 1, "graphic-design"]],
    teachers: [["Анна Лебедева", "UX/UI, Figma"], ["Кирилл Зайцев", "графика, брендинг"]],
  },
  acm: {
    name: "ACM", badge: "ACM",
    description: "Алгоритмы, олимпиадное программирование, спортивное программирование ACM ICPC.",
    categories: ["Разработка"], summary: "6 курсов · 9 преподавателей",
    courses: [["Алгоритмы и структуры данных", "10 недель", 0], ["Динамическое программирование", "4 недели", 0]],
    teachers: [["Павел Громов", "алгоритмы"], ["Ольга Краснова", "competitive programming"]],
  },
  stf: {
    name: "СТФ", badge: "СТФ",
    description: "Студенческий технологический форум — доклады, конференции, open-source проекты.",
    categories: ["Разработка"], summary: "4 курса · 6 преподавателей",
    courses: [["Публичные выступления в IT", "3 недели", 0]],
    teachers: [["Лена Виткова", "tech talks"]],
  },
  ai: {
    name: "АИКС", badge: "AI",
    description: "Клуб искусственного интеллекта и компьютерных систем. ML, NLP, CV.",
    categories: ["Data & ML"], summary: "5 курсов · 7 преподавателей",
    courses: [["Введение в ML", "8 недель", 0, "ml"], ["NLP на практике", "6 недель", 0]],
    teachers: [["Артём Швец", "ML, NLP"]],
  },
  gamedev: {
    name: "Геймдев", badge: "GD",
    description: "Разработка игр: движки, геймдизайн, графика. Ежегодный студенческий game jam.",
    categories: ["Разработка", "Дизайн"], summary: "3 курса · 5 преподавателей",
    courses: [["Unity для начинающих", "6 недель", 0, "gamedev"]],
    teachers: [["Никита Лесь", "Unity, C#"]],
  },
  robotics: {
    name: "Робототехника", badge: "РТ",
    description: "Embedded, ROS, соревнования роботов. Работа с железом и софтом.",
    categories: ["Разработка"], summary: "4 курса · 6 преподавателей",
    courses: [["Введение в ROS", "5 недель", 0]],
    teachers: [["Сергей Дёмин", "embedded, ROS"]],
  },
};
const clubCovers = {
  stf: "stf",
  hack: "frontend",
  design: "design",
  acm: "flutter",
  ai: "ml",
  gamedev: "gamedev",
  robotics: "touchdesigner",
};
const clubCategories = ["Все", "Разработка", "Дизайн", "Data & ML", "Бизнес"];
let clubCategory = "Все";
const courseVisuals = {
  design: ["UX/UI design", ["UX/UI", "DESIGN"], "8 недель"],
  ml: ["Machine Learning", ["MACHINE", "LEARNING"], "10 недель"],
  python: ["Python", ["PYTHON", "DEVELOPMENT"], "6 недель"],
  startup: ["Startup course", ["STARTUP", "COURSE"], "Предпринимательство"],
  analytics: ["Analytics", ["DATA", "ANALYTICS"], "Анализ данных"],
  media: ["Digital Marketing", ["DIGITAL", "MARKETING"], "Маркетинг"],
  "graphic-design": ["Graphic Design x AI", ["GRAPHIC", "DESIGN × AI"], "Графический дизайн"],
  touchdesigner: ["TouchDesigner | DAMN | ITAM", ["TOUCH", "DESIGNER"], "Мультимедиа"],
  gamedev: ["Gamedev курсы ITAM", ["GAME", "DEVELOPMENT"], "Разработка игр"],
  ctf: ["MISIS CTF Club", ["MISIS", "CTF"], "Информационная безопасность"],
  flutter: ["Flutter", ["FLUTTER"], "Мобильная разработка"],
  frontend: ["Frontend F26 ITAM", ["FRONTEND", "DEVELOPMENT"], "Веб-разработка"],
};
let teamSkill = "";
let searchedTeamSkill = "";
const teamSkills = {
  Python: ["python", "питон"],
  "Дизайн": ["дизайн", "design", "ui/ux", "ux/ui", "figma"],
  ML: ["ml", "machine learning", "машинное обучение"],
  "Аналитика": ["аналитик", "analytics", "analyst"],
  Frontend: ["frontend", "front-end", "фронтенд", "react"],
};
let participantFilter = "";
const previewParticipants = [
  ["Дизайн", "Junior", "Анна Морозова", "Figma · UI/UX · ищет команду"],
  ["Python", "Middle", "Дмитрий Орлов", "Python · SQL · 2 хакатона"],
  ["ML", "Junior", "Мария Лебедева", "SQL · визуализация · открыта к проектам"],
];
const eventOptions = () => Object.entries(events).map(([id, event]) => `<option value="${id}">${event[0]}</option>`).join("");
const field = (title, name, value = "") => `<label>${title}<input name="${name}" value="${escape(value)}" required maxlength="100"></label>`;
const tile = (section, title, description, target, id = "") => card(
  `<p class="eyebrow">${section}</p><h2>${target ? button(title, target, id) : title}</h2><small>${description}</small>`, target ? "linked" : ""
);
const hero = (label, title, details) => card(`<p class="eyebrow">${label}</p><div class="score">${title}</div><small>${details}</small>`, "cover");


function syncViewport() {
  const root = document.documentElement;
  if (telegram?.viewportStableHeight > 0) {
    root.style.setProperty("--campus-height", `${telegram.viewportStableHeight}px`);
  }
  for (const edge of ["top", "bottom", "left", "right"]) {
    const inset = (telegram?.safeAreaInset?.[edge] || 0) +
      (telegram?.contentSafeAreaInset?.[edge] || 0);
    root.style.setProperty(`--campus-${edge}`, `${inset}px`);
  }
}

function navigate(next, course = "", back = false) {
  if (!profile || pending || (view === next && (!course || selected === course))) return;
  if (!back) {
    if (tabs.some(([key]) => key === next)) history.length = 0;
    else history.push([view, selected]);
  }
  view = next;
  selected = course || selected;
  enrollmentConfirmed = "";
  if (["course", "lesson", "assignment"].includes(view) && Object.hasOwn(profile.courses, selected)) {
    rememberCourse(selected);
  }
  notify();
  render();
  content.focus({preventScroll: true});
  content.scrollTop = 0;
}

function goBack() {
  if (pending || !history.length) return;
  const [previous, course] = history.pop();
  navigate(previous, course, true);
}

function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function button(label, target, course = "", primary = false) {
  return `<button class="${primary ? "primary" : ""}" data-view="${target}" data-course="${course}">${label}</button>`;
}

function action(label, name, course = "", step = "") {
  return `<button class="primary" data-action="${name}" data-course="${course}" data-step="${step}">${label}</button>`;
}

function card(body, extra = "", attributes = "") {
  return `<section class="card ${extra}" ${attributes}>${body}</section>`;
}

function heading(section, title, description = "") {
  return `${section ? `<p class="eyebrow">${section}</p>` : ""}<h1>${title}</h1>${description ? `<p class="muted">${description}</p>` : ""}`;
}

function form(actionName, fields, label, attributes = "") {
  return `<form data-action="${actionName}" ${attributes}>${fields}<button class="primary">${label}</button></form>`;
}

function textArea(label, name = "body", limit = 3000) {
  return `<label>${label}<textarea name="${name}" required maxlength="${limit}"></textarea></label>`;
}

function courseTitle(id) {
  return catalog[id]?.[0] ?? "Базовая тема";
}

function rememberCourse(id) {
  recentCourse = id;
  try { localStorage.setItem("campus.recentCourse", id); } catch {}
}

function personalEvents(profile) {
  const ids = new Set(profile.registrations);
  if (profile.registered) ids.add("hack");
  return [...ids].filter(id => Object.hasOwn(events, id))
    .sort((a, b) => Date.parse(events[a][6]) - Date.parse(events[b][6]));
}

function eventStartLabel(event, now) {
  const start = new Date(event[6]);
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow", dateStyle: "short" });
  const nextDay = new Date(now + 86400000);
  const day = date.format(start);
  const time = new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", timeStyle: "short" }).format(start);
  if (day === date.format(now)) return `Сегодня в ${time}`;
  if (day === date.format(nextDay)) return `Завтра в ${time}`;
  return event[2];
}

function matchesTeamSkill(team, skill) {
  if (!skill) return true;
  const role = (team.roles || "").toLowerCase();
  const terms = Object.hasOwn(teamSkills, skill) ? teamSkills[skill] : [skill.toLowerCase()];
  return (team.filled || 1) < team.capacity && terms.some(term => role.includes(term));
}

function render() {
  const course = catalog[selected];
  const progress = profile.courses[selected];
  const submission = profile.submissions.find(work => work.course === selected);
  const grades = profile.submissions.map(work => work.grade).filter(Number.isFinite);
  const averageGrade = grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade, 0) / grades.length) : 0;
  const theme = Object.hasOwn(courseVisuals, profile.theme) ? profile.theme : "base";
  document.documentElement.dataset.theme = theme;
  const themeName = theme === "ml" ? "ML" : courseVisuals[theme]?.[0] || "Базовая";
  const themeBar = `<button class="theme-bar" data-view="themes"><span><i aria-hidden="true"></i>Тема: ${themeName}</span><span>Изменить ›</span></button>`;
  document.querySelector(".preview-chrome").hidden = !profile.demo;
  document.querySelector("#avatar").textContent = profile.name.charAt(0).toUpperCase();
  const parent = {
    club: "clubs", clubCourse: "clubs", course: "courses", lesson: "courses", assignment: "courses", submitted: "courses",
    hackathon: "events", registration: "events", registered: "events", teams: "events", team: "events",
    participants: "events", applications: "events", applied: "events", newTeam: "events",
    profile: "home", portfolio: "home", themes: "home", grades: "home", achievements: "home", certificate: "home", curator: "home",
  };
  navigation.innerHTML = tabs.map(([key, icon, label]) => (
    `<button data-view="${key}" ${key === (parent[view] || view) ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icon}</svg>${label}</button>`
  )).join("");
  const visible = {
    home: () => {
      const now = Date.now();
      const ids = personalEvents(profile);
      const next = ids.find(id => Date.parse(events[id][6]) >= now);
      return heading("Моё расписание", "Ближайшие события", "Занятия ваших курсов и мероприятия,<br>на которые вы записались") +
      themeBar +
      '<h2 class="schedule-title">Занятия и мероприятия</h2>' +
      (next ? card(`<p class="eyebrow">Ближайшее событие</p><h2>${button(events[next][0], "hackathon", next)}</h2><small>${eventStartLabel(events[next], now)} · ${events[next][4]}</small>`, "linked next-event") : "") +
      (profile.demo || profile.courses.analytics !== undefined ? card(`<div class="schedule-cover"><div class="course-cover schedule-banner">DATA<br>ANALYTICS</div></div><h2>${button("Data Analytics", "course", "analytics")}</h2><small>Анализ данных</small>`, "linked schedule-card schedule-analytics") : "") +
      ids.filter(id => id !== next).map(id => tile(events[id][2], events[id][0], events[id][4], "hackathon", id)).join("") +
      (profile.demo ? tile("Практика курса", "Data Analytics · Проверка качества данных", "", "course", "analytics") : "") +
      card(`<p class="eyebrow">Мой рейтинг</p><div class="rating-line"><strong>${averageGrade} / 100</strong>${button("Мой ITAM →", "profile")}</div>`, "theme-rating") +
      profile.announcements.map(body => card(`<h2>Объявление куратора</h2><pre>${escape(body)}</pre>`)).join("");
    },
    courses: () => heading("", "Курсы", "Материалы, задания и прогресс обучения") +
      (Object.hasOwn(catalog, recentCourse) && Object.hasOwn(profile.courses, recentCourse) && profile.courses[recentCourse] < 3
        ? tile("Продолжить обучение", courseTitle(recentCourse), catalog[recentCourse][profile.courses[recentCourse] + 1], "lesson", recentCourse) : "") +
      [...new Set([...Object.keys(courseVisuals), ...Object.keys(catalog)])].map(id => {
        const [title, cover, description] = courseVisuals[id] || [courseTitle(id), [courseTitle(id)], "Курс ITAM"];
        const courseProgress = profile.courses[id];
        const percent = Math.round((courseProgress || 0) / 3 * 100);
        const work = profile.submissions.find(item => item.course === id);
        return card(`<div class="course-cover ${id}" aria-hidden="true">${cover.join("<br>")}</div>
          <div><h2>${button(title, "course", id)}</h2><small>${description}</small>
            ${work?.grade != null ? `<p class="accent">Рейтинг: ${work.grade}/100</p>` : ""}
            ${courseProgress === undefined ? "" :
              `<progress max="100" value="${percent}" aria-label="Прогресс курса"></progress>
              <small>${percent}% пройдено</small>`}
          </div>`, `linked catalog-card catalog-${id}`, `data-catalog-course="${id}"`);
      }).join(""),
    clubs: () => heading("Сообщество / Клубы", "Клубы", "Объединения ITAM. Выбирай направление — внутри курсы, преподаватели и мероприятия клуба.") +
      `<div class="club-filters" aria-label="Направления клубов">${clubCategories.map(category =>
        `<button data-club-category="${category}" aria-pressed="${category === clubCategory}">${category}</button>`).join("")}</div>` +
      Object.entries(clubs).filter(([, club]) => clubCategory === "Все" || club.categories.includes(clubCategory)).map(([id, club]) =>
        card(`<div class="club-banner">${courseImage(clubCovers[id]) || `<span class="club-badge">${club.badge}</span>`}</div><div class="club-info"><p class="eyebrow">Клуб ITAM</p><h2>${button(club.name, "club", id)}</h2><small>${club.summary}</small></div>`,
          `linked club-card club-${id}`, `data-club="${id}"`)).join(""),
    club: () => {
      const club = clubs[selected];
      return `<article class="club-detail club-${selected}">${button("‹ Клубы", "clubs")}
        <p class="eyebrow club-detail-label">${club.name}</p>
        <h1>${club.name}</h1><p class="muted club-description">${club.description}</p>
        <section aria-label="Курсы клуба"><h2>Курсы клуба</h2>
          ${club.courses.map(([name, length, teacher, id], index) => `<button class="club-row club-course-row"
            data-view="${id ? "course" : "clubCourse"}" data-course="${id || `${selected}:${index}`}">
            <span>${name}<small>${length} · преподаватель: ${club.teachers[teacher][0]}</small></span><span class="club-chevron" aria-hidden="true">›</span>
          </button>`).join("")}
        </section>
        <section aria-label="Преподаватели клуба"><h2>Преподаватели клуба</h2>
          ${club.teachers.map(([name, subject]) => `<div class="club-row club-teacher-row">
            <span class="club-teacher-avatar" aria-hidden="true">${name[0]}</span>
            <span>${name}<small>Преподаватель · ${subject}</small></span>
          </div>`).join("")}
        </section>
      </article>`;
    },
    clubCourse: () => {
      const [clubId, index] = selected.split(":");
      const club = clubs[clubId];
      const [name, length, teacher] = club.courses[index];
      return `<article class="club-detail club-${clubId}">${button(`‹ ${club.name}`, "club", clubId)}
        ${heading("Курс клуба", name, `${length} · преподаватель: ${club.teachers[teacher][0]}`)}
        <p class="muted">Учебные материалы пока не опубликованы.</p></article>`;
    },
    course: () => heading("Мой образовательный курс", courseVisuals[selected]?.[0] || course[0],
      "Материалы, задания и результаты обучения") +
      (progress === undefined ? action("Записаться на курс", "enroll", selected) : "") +
      (enrollmentConfirmed === selected ? '<div class="enrollment-confirmed" role="status"><span aria-hidden="true">★</span>Вы записаны на курс</div>' : "") +
      themeBar +
      (progress === undefined ? "" : card(`<p class="eyebrow">Твой прогресс</p>
        <div class="course-progress-value"><strong>${Math.round((progress || 0) / 3 * 100)}%</strong><small>курс завершён</small></div>
        <progress max="3" value="${progress || 0}" aria-label="Прогресс курса"></progress>
        ${progress < 3 ? button("Продолжить обучение →", "lesson", selected, true) : button("Итоговое задание →", "assignment", selected, true)}
      `, "theme-progress")) +
      (progress < 3 ? tile("Следующий модуль", course[progress + 1], "Материалы · практика", "lesson", selected) : "") +
      card(`<p class="eyebrow">Мой рейтинг</p><div class="rating-line"><strong>${submission?.grade ?? 0} / 100</strong><small>${submission?.grade != null ? "Оценка за итоговую работу" : "Оценок пока нет"}</small></div>`, "theme-rating") +
      `<h2>Модули курса</h2>` + course.slice(1).map((title, index) => card(`<p class="eyebrow">0${index + 1} · ${progress > index ? "Завершено" : progress === index ? "В процессе" : "Модуль"}</p><h2>${title}</h2><small>Материалы · практика</small>`)).join("") +
      (progress === undefined ? "" : '<h2>Мой статус</h2>' +
        card(`<table><thead><tr><th>Домашние задания</th><th>Доп. активность</th><th>Курсовая</th></tr></thead><tbody><tr><td>${submission?.grade ?? "—"}</td><td>—</td><td>—</td></tr></tbody></table>`) +
        '<h2>Недавняя история оценивания</h2>' +
        (profile.grade_history.filter(item => item.course === selected).slice(0, 5).map(item =>
          tile(escape(item.date + " UTC"), `${escape(item.grader)} · ${item.grade} баллов`, escape(item.feedback))).join("") || tile("", "Оценок пока нет", "")) +
        tile("Домашняя работа", selected === "python" ? "Списки и словари" : "Итоговое задание", `Дедлайн 12 декабря · до 100 баллов`, progress === 3 ? "assignment" : "lesson", selected) +
        tile("Место проведения", selected === "design" ? "Б-829" : "Учебные материалы в Campus", "")),
    lesson: () => progress < 3
      ? heading(`Модуль ${progress + 1} / Урок`, selected === "python" && progress === 1 ? "Словари в Python" : course[progress + 1], `${course[0]} · 18 минут`) +
        hero("Теория", selected === "python" && progress === 1 ? "Ключи и значения" : course[progress + 1], "Выполни упражнение на собственном примере.") +
        (selected === "python" && progress === 1 ? tile("Пример кода", "student = { 'name': 'Анна' }", "print(student['name']) → Анна") : "") +
        tile("Материалы", "Конспект и примеры", course[progress + 1]) +
        tile("Практика", "Проверь свои знания", "Запиши исходные данные, шаги и результат.") +
        action(progress === 2 ? "Завершить урок и перейти к заданию" : "Отметить урок пройденным", "lesson", selected, progress + 1)
      : button("Перейти к заданию", "assignment", selected, true),
    submitted: () => heading("Обучение / Статус", "Задание отправлено", "Куратор получил твоё решение") +
      hero("На проверке", "Всё готово!", "Оценка и комментарий появятся в разделе успеваемости.") +
      tile("Результаты", "Успеваемость", "", "grades") + button("Вернуться к курсу", "course", selected, true),
    assignment: () => heading("Обучение / Практика", selected === "python" ? "Списки и словари" : "Итоговое задание", "Дедлайн 12 декабря · 100 баллов") +
      tile("Задание", selected === "python" ? "Каталог студентов" : "Итоговая практика", selected === "python" ? "Создай словарь с именами и оценками. Выведи средний балл." : "Собери результаты трёх упражнений.") +
      tile("Критерии · 100 баллов", "Работа с данными", "Корректность — 60 · структура — 20 · стиль — 20") +
      card(`<p class="eyebrow">Твоё решение</p>
        ${submission ? `<h2>${submission.grade === null ? "Работа отправлена" : `Оценка ${submission.grade} / 100`}</h2><pre>${escape(submission.feedback || submission.body)}</pre>` : ""}
        ${!submission || submission.grade === null ? form("submit", textArea("Вставь ссылку или текст решения"), "Отправить на проверку") : ""}`),
    events: () => heading("Вне учёбы", "Мероприятия", "Хакатоны, мастер-классы и конкурсы") +
      card(`<div class="hack-cover schedule-banner"><span>19–20 дек</span>ITAM<br><b>HACK 2026</b></div><h2>${button("ITAM Hack 2026", "hackathon", "hack")}</h2><small>Очный формат · 36 часов · 3–5 человек</small><button class="event-link" data-view="hackathon" data-course="hack">Регистрация до 17 декабря →</button>`, "linked event-feature schedule-card") +
      card(`<h2>${button("Team Finder", "teams")}</h2><small>Найди людей для хакатона</small><button class="event-link" data-view="teams" data-course="">Открыть поиск →</button>`, "linked event-feature") +
      tile("16 декабря · 18:00", events.workshop[0], events.workshop[4], "hackathon", "workshop"),
    hackathon: () => {
      const id = events[selected] ? selected : "hack";
      const item = events[id];
      const isHack = id === "hack";
      const registered = profile.registrations.includes(id) || (isHack && profile.registered);
      return heading(isHack ? "События / Хакатон" : "События / Мероприятие", item[0], isHack ? "19–20 декабря · университет" : `${item[2]} · ${item[4]}`) +
        hero(isHack ? "Регистрация до 17 дек" : "О мероприятии", isHack ? "36 часов идей" : item[0], item[1]) +
        tile("Формат", isHack ? "Очно · 3–5 участников" : item[5], isHack ? "Разработка, дизайн, данные и бизнес" : item[4]) +
        tile("Программа", isHack ? "19 декабря · 10:00" : item[2], isHack ? "Открытие, работа над проектом, менторские сессии" : `Окончание · ${item[3]}`) +
        (registered ? button("Вы зарегистрированы", "registered", id, true) :
          isHack ? action("Зарегистрироваться", "register_hack") : button("Зарегистрироваться", "registration", id, true)) +
        button("Найти команду", "teams", "", true);
    },
    registration: () => heading("События / Регистрация", "Данные участника", events[selected][0]) + form("register",
      card(field("Имя", "name", profile.name)) + card(field("Команда", "team", "Без команды")) +
      card(field("Роль", "role")) + card(field("Университет", "university")), "Сохранить данные"),
    registered: () => heading("События / Статус", "Ты в списке!", events[selected][0]) +
      hero("Регистрация подтверждена", "До встречи!", selected === "hack" ? "19 декабря · 10:00 · главный корпус" : `${events[selected][2]} · ${events[selected][4]}`) +
      tile("Следующий шаг", "Найди единомышленников", selected === "hack" ? "Собери команду до начала хакатона" : "Собери команду до начала события") +
      button("Перейти к командам", "teams", "", true) +
      (selected === "hack" && !profile.registration_details?.includes("hack") ? `<div class="registration-extra">${button("Указать команду, роль и университет", "registration", "hack")}</div>` : ""),
    teams: () => {
      const teams = searchedTeamSkill ? profile.teams.filter(team => matchesTeamSkill(team, searchedTeamSkill)) : [];
      return heading("Сообщество / Team Finder", "Найди команду", "Люди, с которыми можно сделать больше") +
        `<div class="chips">${button("Команды", "teams")}${button("Участники", "participants")}${button("Мои заявки", "applications")}</div>` +
        `<form class="team-skill-filter" data-action="find-teams">
          <label for="team-skill">Мой навык</label>
          <div class="chips team-skill-options">${Object.keys(teamSkills).map(skill =>
            `<button type="button" data-team-skill="${skill}" aria-pressed="${teamSkill === skill}">${skill}</button>`).join("")}</div>
          <div class="row"><input id="team-skill" name="role" value="${escape(teamSkill)}" placeholder="Например, Figma" maxlength="80" required><button>Найти</button></div>
        </form>` +
        (searchedTeamSkill ? `<div id="team-results">${teams.map(team => tile(`${team.event === "hack" ? "Campus Hack" : events[team.event]?.[0]} · ${team.filled || 1}/${team.capacity} мест`, escape(team.name),
          escape(team.id === -1 ? "Ищем Python-разработчика и дизайнера" : team.id === -2 ? "Аналитика · ML · продукт" : team.roles || team.description), "team", team.id)).join("") || tile("", "Команды не найдены", "Попробуй указать другой навык")}</div>` : "") +
        (profile.demo ? tile("Участники", "Анна · UX-дизайнер", "Figma · прототипирование · Junior", "participants") : "") +
        button("Смотреть участников", "participants", "", true) + button("Создать команду", "newTeam", "", true);
    },
    team: () => {
      const team = profile.teams.find(item => String(item.id) === selected);
      const filled = team.filled || 1;
      return heading(`Team Finder / ${events[team.event]?.[0]}`, escape(team.name), `Свободных мест: ${team.capacity - filled}`) +
        hero(`${filled} / ${team.capacity} участников`, escape(team.name), escape(team.description)) +
        tile("Состав", escape(team.captain), "Капитан") +
        tile("Ищем", escape(team.roles || "Роли уточняются"), `${team.capacity - filled} свободных мест`) +
        (team.applied ? tile("Заявка", "На рассмотрении", "") : team.owner !== profile.id && filled < team.capacity ?
          `<button class="primary" data-action="apply" data-team="${team.id}">Подать заявку</button>` : "") +
        (team.applicants || []).map(name => tile("Входящая заявка", escape(name), "")).join("") +
        button("Назад к поиску", "teams", "", true);
    },
    applications: () => heading("Team Finder / Заявки", "Мои заявки") +
      (profile.teams.filter(team => team.applied).map(team => tile("На рассмотрении", escape(team.name), events[team.event]?.[0], "team", team.id)).join("") || tile("", "Заявок пока нет", "")) +
      button("Вернуться к поиску", "teams", "", true),
    applied: () => {
      const team = profile.teams.find(item => String(item.id) === selected);
      return heading("Team Finder / Заявка", "Заявка отправлена", escape(team?.name)) +
        hero("Ожидание ответа", "Первый шаг сделан", "Заявка доступна капитану в карточке команды.") +
        tile("Мои заявки", escape(team?.name), "На рассмотрении", "applications") +
        button("Вернуться к поиску", "teams", "", true);
    },
    participants: () => heading("Team Finder / Участники", "Единомышленники", profile.demo ? "Фильтруй по навыкам" : "Капитаны команд") +
      (profile.demo ? `<div class="chips">${["Все", "Дизайн", "Python", "ML"].map(tag =>
        `<button data-participant-filter="${tag}" aria-pressed="${tag === (participantFilter || "Все")}">${tag}</button>`).join("")}</div>` +
        previewParticipants.filter(([tag]) => !participantFilter || tag === participantFilter)
          .map(([tag, level, name, details]) => tile(`${tag} · ${level}`, name, details)).join("") :
        [...new Set(profile.teams.map(team => team.captain))].map(name => tile("Капитан", escape(name), "")).join("")) +
      button("К списку команд", "teams", "", true),
    newTeam: () => heading("Team Finder / Новая команда", "Создай команду", "Расскажи о проекте и нужных навыках") +
      form("team", card(field("Название", "name")) + card(`<label>Мероприятие<select name="event">${eventOptions()}</select></label>`) +
        card(textArea("Описание", "description", 500)) +
        card('<label>Размер команды<input type="number" name="capacity" min="2" max="50" value="5" required></label>' + field("Роли через запятую · до 4", "roles")),
        "Опубликовать объявление"),
    profile: () => heading("Личное пространство / Мой ITAM", escape(profile.name), profile.username ? `@${escape(profile.username)}` : "Курсы и мероприятия") +
      hero("Академический рейтинг", `${averageGrade} / 100`, grades.length ? "Средний балл за оценённые работы" : "Оценок пока нет") +
      '<h2>Мои курсы</h2>' + (Object.keys(profile.courses).map(id => tile("Обучение", courseTitle(id), "Прогресс, домашняя работа и оценки", "course", id)).join("") || button("Выбрать курс", "courses")) +
      '<h2>Мои хакатоны и мероприятия</h2>' + ([...new Set([...profile.registrations, ...(profile.registered ? ["hack"] : [])])].map(id =>
        tile(events[id][2], events[id][0], events[id][4], "hackathon", id)).join("") || button("Открыть мероприятия", "events")) +
      tile("Портфолио", "Мои работы", "Репозитории, макеты и проекты", "portfolio") +
      tile("", "Достижения", "Учебные результаты", "achievements") +
      tile("Документы", "Дипломы и сертификаты", "", "certificate") +
      button("Моё расписание", "home", "", true) + button("Каталог курсов", "courses", "", true) + button("Мои результаты", "grades", "", true) + (profile.curator ? button("Кабинет куратора", "curator", "", true) : ""),
    portfolio: () => {
      const works = profile.portfolio || [];
      return heading("Мой ITAM", "Мои работы", "Добавь до трёх ссылок на свои проекты") +
        works.map(({title, url}) => card(`<h2>${escape(title)}</h2><a class="event-link portfolio-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Открыть работу ↗</a>`)).join("") +
        `<details class="portfolio-editor" ${works.length ? "" : "open"}><summary>${works.length ? "Редактировать работы" : "Добавить работы"}</summary>` +
        form("portfolio", [1, 2, 3].map(slot => {
          const work = works.find(item => item.slot === slot);
          return card(`<h2>Работа ${slot}</h2>
            <label>Название<input name="title${slot}" maxlength="100" value="${escape(work?.title)}"></label>
            <label>Ссылка<input name="url${slot}" type="url" maxlength="2048" placeholder="https://github.com/…" value="${escape(work?.url)}"></label>`);
        }).join("") + (works.length ? '<p class="muted">Чтобы убрать работу, очисти оба её поля.</p>' : ""), "Сохранить работы") +
        "</details>";
    },
    achievements: () => heading("Портфолио / Награды", "Твои достижения") +
      hero("Коллекция", "Профессиональный рост", "Награды за знания, инициативу и проекты") +
      tile("Обучение", "Завершённые курсы", Object.values(profile.courses).filter(n => n === 3).length) +
      tile("Практика", "Оценённые работы", profile.submissions.filter(work => work.grade !== null).length),
    certificate: () => heading("Портфолио / Документы", "Сертификат", "Подтверждение освоенных навыков") +
      (profile.submissions.filter(work => work.grade >= 60).map(work => hero("Campus / Education", "СЕРТИФИКАТ",
        `${escape(profile.name)} · ${courseTitle(work.course)} · ${work.grade} / 100`)).join("") || tile("", "Сертификатов пока нет", "Сертификат появится после оценки от 60 баллов")) +
      button("К профилю", "profile", "", true),
    themes: () => heading("Персонализация по курсам", "Оформление приложения", "Тема открывается после записи на соответствующий курс.") +
      ["base", ...Object.keys(catalog)].map(id => `<section class="card${theme === id ? " theme-selected" : ""}" data-theme="${id}"><div class="row"><h2 class="theme-name"><span class="theme-swatch" aria-hidden="true"></span>${courseVisuals[id]?.[0] || courseTitle(id)}</h2>${
        id === "base" || Object.hasOwn(profile.courses, id)
          ? `<div class="theme-choice"><button data-action="theme" data-course="${id}" ${theme === id ? "inert" : ""}>Применить</button><small ${theme === id ? "" : "hidden"} tabindex="-1">Выбрана</small></div>`
          : button("Открыть курс", "course", id)
      }</div></section>`).join(""),
    grades: () => heading("Личный кабинет", "Успеваемость") +
      (Object.keys(profile.courses).length ? Object.entries(profile.courses).map(([id, count]) => {
        const work = profile.submissions.find(item => item.course === id);
        return card(`<h2>${courseTitle(id)}</h2><p>${count} из 3 уроков</p>${work?.grade != null ? `<p class="accent">${work.grade} / 100</p><p>${escape(work.feedback)}</p>` : ""}${
          work?.grade >= 60 ? `<p class="eyebrow">Сертификат Campus</p><p>${escape(profile.name)} · ${courseTitle(id)}</p>` : ""
        }`);
      }).join("") : card("<p>Запишитесь на курс, чтобы видеть прогресс.</p>")),
    curator: () => heading("Кабинет куратора", "Рабочий кабинет") +
      card(`<h2>Объявление студентам</h2>${form("announce", textArea("Сообщение", "body", 2000), "Опубликовать в Campus")}`) +
      `<h2>Студенты и проверка работ</h2>` +
      (profile.students.length ? profile.students.map(item => card(`<h2>${escape(item.name)}</h2><p>${courseTitle(item.course)} · ${item.progress} из 3</p>${
        item.body ? `<pre>${escape(item.body)}</pre>${form("grade",
          `<label>Оценка<input type="number" name="grade" min="0" max="100" required value="${item.grade ?? ""}"></label>` + textArea("Комментарий", "feedback", 2000),
          "Сохранить оценку", `data-student="${escape(item.student)}" data-course="${item.course}"`)}` : "<small>Работа ещё не отправлена</small>"
      }`)).join("") : card("<p>Записей на курсы пока нет.</p>")),
  };
  content.dataset.view = view;
  content.innerHTML = visible[view]();
  if (history.length) telegram?.BackButton?.show();
  else telegram?.BackButton?.hide();
}

function notify(message = "") {
  status.textContent = message;
  status.hidden = !message;
}

async function request(data = {}) {
  if (pending) return;
  pending = true;
  const changingTheme = data.action === "theme";
  if (!changingTheme) notify();
  try {
    const response = await fetch("./api", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Telegram-Init-Data": telegram?.initData || ""},
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Запрос не выполнен.");
    profile = result;
    if (data.action === "enroll") {
      enrollmentConfirmed = data.course;
      rememberCourse(data.course);
    }
    if (data.action === "lesson") {
      view = data.step === 3 ? "assignment" : "course";
      if (history.at(-1)?.[0] === "course") history.pop();
    }
    if (data.action === "register_hack") {
      history.push([view, selected]);
      selected = "hack";
      view = "registered";
    }
    if (data.action === "register") {
      view = "registered";
      if (history.at(-1)?.[0] === "registered") history.pop();
    }
    if (data.action === "submit") view = "submitted";
    if (data.action === "apply") view = "applied";
    if (data.action === "team") {
      view = "teams";
      teamSkill = "";
      searchedTeamSkill = "";
      history.length = 0;
    }
    const previousScroll = content.scrollTop;
    const restoreThemeFocus = changingTheme && document.activeElement?.dataset.action === "theme";
    render();
    if (changingTheme) {
      content.scrollTop = previousScroll;
      if (restoreThemeFocus) content.querySelector(".theme-selected .theme-choice small")?.focus({preventScroll: true});
    } else if (data.action) {
      content.scrollTop = 0;
      if (!["enroll", "register", "register_hack", "submit", "apply", "team"].includes(data.action)) notify("Сохранено");
    }
  } catch (error) {
    if (!profile) content.innerHTML = heading("ITAM.Bot", "Campus");
    notify(error.message);
  } finally {
    pending = false;
  }
}

document.addEventListener("click", event => {
  if (!profile || pending) return;
  const target = event.target.closest("button");
  if (target?.id === "brand-animation") {
    if (!target.classList.contains("is-animating")) {
      target.querySelector(".brand-star").addEventListener("animationend", () => {
        target.classList.remove("is-animating");
      }, {once: true});
      target.classList.add("is-animating");
    }
    return;
  }
  if (!target) {
    const courseCard = event.target.closest("[data-catalog-course]");
    const club = event.target.closest("[data-club]");
    if (courseCard) navigate("course", courseCard.dataset.catalogCourse);
    else if (club) navigate("club", club.dataset.club);
    return;
  }
  if (target.dataset.clubCategory) {
    const scroll = content.querySelector(".club-filters").scrollLeft;
    clubCategory = target.dataset.clubCategory;
    render();
    content.querySelector(".club-filters").scrollLeft = scroll;
    return;
  }
  if (target.hasAttribute("data-team-skill")) {
    const skill = target.dataset.teamSkill;
    const input = content.querySelector("#team-skill");
    input.value = teamSkill === skill ? "" : skill;
    updateTeamSkill(input);
    return;
  }
  if (target.dataset.participantFilter) {
    participantFilter = target.dataset.participantFilter === "Все" ? "" : target.dataset.participantFilter;
    render();
  }
  if (target.id === "preview-back") {
    if (history.length) goBack();
    else navigate("clubs");
  }
  if (target.dataset.view) {
    navigate(target.dataset.view, target.dataset.course);
  }
  if (target.dataset.action) {
    request({action: target.dataset.action, course: target.dataset.course, step: Number(target.dataset.step), team: Number(target.dataset.team)});
  }
});

function updateTeamSkill(input) {
  teamSkill = input.value;
  searchedTeamSkill = "";
  content.querySelector("#team-results")?.remove();
  for (const choice of content.querySelectorAll("[data-team-skill]")) {
    choice.setAttribute("aria-pressed", String(choice.dataset.teamSkill === teamSkill));
  }
}

document.addEventListener("input", event => {
  if (event.target.id === "team-skill") updateTeamSkill(event.target);
});

document.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const values = Object.fromEntries(new FormData(form));
  if (form.dataset.action === "find-teams") {
    teamSkill = values.role.trim();
    if (!teamSkill) return;
    searchedTeamSkill = teamSkill;
    render();
    return;
  }
  if ("capacity" in values) values.capacity = Number(values.capacity);
  if ("grade" in values) values.grade = Number(values.grade);
  if (form.dataset.action === "register") values.event = selected;
  request({...values, action: form.dataset.action, course: form.dataset.course || selected, student: form.dataset.student});
});

telegram?.onEvent("viewportChanged", syncViewport);
if (telegram?.isVersionAtLeast("8.0")) {
  telegram.onEvent("safeAreaChanged", syncViewport);
  telegram.onEvent("contentSafeAreaChanged", syncViewport);
}
telegram?.BackButton?.onClick(goBack);
telegram?.expand();
syncViewport();
telegram?.ready();
const splash = document.querySelector("#splash");
const splashDelay = new Promise(resolve => setTimeout(resolve, 3000));
Promise.all([splashDelay, request()]).finally(() => {
  splash.hidden = true;
  document.querySelector(".shell").inert = false;
});
