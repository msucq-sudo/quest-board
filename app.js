const STORAGE_KEYS = {
  quests: "quest-board.quests",
  completedQuests: "quest-board.completed-quests",
  profile: "quest-board.profile"
};

const TITLES = [
  { id: "apprentice-adventurer", minLevel: 1, name: "見習い冒険者", file: "apprentice-adventurer.png" },
  { id: "journey-seeker", minLevel: 2, name: "旅立ちの探索者", file: "journey-seeker.png" },
  { id: "quest-finisher", minLevel: 3, name: "依頼達成者", file: "quest-finisher.png" },
  { id: "azure-challenger", minLevel: 4, name: "蒼炎の挑戦者", file: "azure-challenger.png" },
  { id: "silver-knight", minLevel: 5, name: "銀紋の騎士", file: "silver-knight.png" },
  { id: "crimson-conqueror", minLevel: 6, name: "紅蓮の征服者", file: "crimson-conqueror.png" },
  { id: "kingdom-guardian", minLevel: 7, name: "王国の守護者", file: "kingdom-guardian.png" },
  { id: "star-sage", minLevel: 8, name: "星導の賢者", file: "star-sage.png" },
  { id: "legendary-hero", minLevel: 9, name: "伝説の英雄", file: "legendary-hero.png" },
  { id: "mythic-champion", minLevel: 10, name: "神話級の覇者", file: "mythic-champion.png" }
];

const PLACEHOLDER_AVATAR =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#7b2728" />
          <stop offset="100%" stop-color="#261112" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" rx="36" fill="url(#bg)" />
      <circle cx="200" cy="150" r="72" fill="#f0ca74" opacity="0.92" />
      <path d="M106 320c16-52 56-86 94-86s78 34 94 86" fill="#f0ca74" opacity="0.92" />
      <path d="M95 56h210l-18 34H113z" fill="#f8e4b2" opacity="0.9" />
      <text x="200" y="372" font-size="28" text-anchor="middle" fill="#fff5da" font-family="sans-serif">Avatar</text>
    </svg>
  `);

const state = loadState();

const elements = {
  form: document.getElementById("quest-form"),
  title: document.getElementById("quest-title"),
  description: document.getElementById("quest-description"),
  dueDate: document.getElementById("quest-due-date"),
  formMessage: document.getElementById("form-message"),
  activeQuests: document.getElementById("active-quests"),
  completedQuests: document.getElementById("completed-quests"),
  activeTemplate: document.getElementById("active-quest-template"),
  completedTemplate: document.getElementById("completed-quest-template"),
  playerLevel: document.getElementById("player-level"),
  completedCount: document.getElementById("completed-count"),
  currentTitle: document.getElementById("current-title"),
  nextTitleHint: document.getElementById("next-title-hint"),
  progressText: document.getElementById("progress-text"),
  progressBar: document.getElementById("progress-bar"),
  avatarImage: document.getElementById("avatar-image")
};

initialize();

function initialize() {
  if (elements.form) {
    elements.form.addEventListener("submit", handleCreateQuest);
  }
  render();
}

function loadState() {
  const quests = readStorageArray(STORAGE_KEYS.quests);
  const completedQuests = readStorageArray(STORAGE_KEYS.completedQuests);
  const profile = readStorageObject(STORAGE_KEYS.profile, {});

  return {
    quests: normalizeQuests(quests, "active"),
    completedQuests: normalizeQuests(completedQuests, "completed"),
    profile
  };
}

function normalizeQuests(value, fallbackStatus) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => item && typeof item.id === "string" && typeof item.title === "string")
    .map((item) => ({
      id: item.id,
      title: item.title,
      description: typeof item.description === "string" ? item.description : "",
      dueDate: typeof item.dueDate === "string" ? item.dueDate : "",
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
      completedAt: typeof item.completedAt === "string" ? item.completedAt : "",
      status: item.status === "completed" ? "completed" : fallbackStatus
    }));
}

function readStorageArray(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn(`Failed to read ${key}`, error);
    return [];
  }
}

function readStorageObject(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Failed to read ${key}`, error);
    return fallback;
  }
}

function handleCreateQuest(event) {
  event.preventDefault();

  const title = elements.title.value.trim();
  const description = elements.description.value.trim();
  const dueDate = elements.dueDate.value;

  if (!title) {
    setFormMessage("タイトルを入力するとクエストを貼れます。");
    elements.title.focus();
    return;
  }

  const quest = {
    id: crypto.randomUUID(),
    title,
    description,
    dueDate,
    createdAt: new Date().toISOString(),
    completedAt: "",
    status: "active"
  };

  state.quests.unshift(quest);
  persistState();
  elements.form.reset();
  setFormMessage(`「${title}」をクエストボードに貼りました。`);
  render();
}

function completeQuest(questId) {
  const index = state.quests.findIndex((quest) => quest.id === questId);

  if (index === -1) {
    return;
  }

  const [quest] = state.quests.splice(index, 1);
  state.completedQuests.unshift({
    ...quest,
    status: "completed",
    completedAt: new Date().toISOString()
  });

  persistState();
  render();
}

function persistState() {
  const profile = buildProfile();
  state.profile = profile;

  localStorage.setItem(STORAGE_KEYS.quests, JSON.stringify(state.quests));
  localStorage.setItem(STORAGE_KEYS.completedQuests, JSON.stringify(state.completedQuests));
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

function buildProfile() {
  const completedCount = state.completedQuests.length;
  const level = calculateLevel(completedCount);
  const activeTitle = getTitleForLevel(level);

  return {
    completedCount,
    level,
    titleId: activeTitle.id
  };
}

function getTitleForLevel(level) {
  return TITLES.reduce((current, title) => {
    return level >= title.minLevel ? title : current;
  }, TITLES[0]);
}

function render() {
  const profile = buildProfile();
  state.profile = profile;
  renderPlayer(profile);
  renderActiveQuests();
  renderCompletedQuests();
}

function renderPlayer(profile) {
  const { completedCount, level } = profile;
  const activeTitle = getTitleForLevel(level);
  const progress = getLevelProgress(completedCount, level);
  const nextTitle = TITLES.find((title) => title.minLevel > level);
  const questsUntilNextLevel = progress.requiredForNextLevel - progress.completedWithinLevel;
  const questsUntilNextTitle = nextTitle
    ? Math.max(0, getRequiredCompletionsForLevel(nextTitle.minLevel) - completedCount)
    : 0;

  elements.playerLevel.textContent = String(level);
  elements.completedCount.textContent = String(completedCount);
  elements.currentTitle.textContent = activeTitle.name;
  elements.progressText.textContent = `${progress.completedWithinLevel} / ${progress.requiredForNextLevel} quests`;
  elements.progressBar.style.width = `${progress.progressPercent}%`;
  elements.avatarImage.src = `./assets/avatars/${activeTitle.file}`;
  elements.avatarImage.alt = `${activeTitle.name}のアバター`;
  elements.avatarImage.onerror = () => {
    elements.avatarImage.onerror = null;
    elements.avatarImage.src = PLACEHOLDER_AVATAR;
  };

  if (nextTitle) {
    elements.nextTitleHint.textContent = `次の称号「${nextTitle.name}」まであと${questsUntilNextTitle}件`;
  } else {
    elements.nextTitleHint.textContent = `最高称号に到達中。次のレベルまであと${questsUntilNextLevel}件`;
  }
}

function renderActiveQuests() {
  if (!elements.activeQuests || !elements.activeTemplate) {
    return;
  }

  elements.activeQuests.innerHTML = "";

  const sortedQuests = [...state.quests].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (sortedQuests.length === 0) {
    elements.activeQuests.append(createEmptyState(
      "empty-state empty-state--board",
      "まだクエストは貼られていません。最初の自己投資を1つ選んで、このボードに掲示しましょう。"
    ));
    return;
  }

  sortedQuests.forEach((quest) => {
    const fragment = elements.activeTemplate.content.cloneNode(true);
    const article = fragment.querySelector(".quest-card");
    const date = fragment.querySelector(".quest-card__date");
    const title = fragment.querySelector(".quest-card__title");
    const description = fragment.querySelector(".quest-card__description");
    const button = fragment.querySelector(".quest-card__button");

    date.textContent = quest.dueDate ? `期限: ${formatDate(quest.dueDate)}` : `作成日: ${formatDate(quest.createdAt)}`;
    title.textContent = quest.title;
    description.textContent = quest.description || "説明はありません。小さくても一歩ずつ進めよう。";
    button.addEventListener("click", () => completeQuest(quest.id));

    article.style.setProperty("--tilt", `${randomTiltForQuest(quest.id)}deg`);
    elements.activeQuests.append(fragment);
  });
}

function renderCompletedQuests() {
  if (!elements.completedQuests || !elements.completedTemplate) {
    return;
  }

  elements.completedQuests.innerHTML = "";

  const sortedQuests = [...state.completedQuests].sort((a, b) => {
    return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
  });

  if (sortedQuests.length === 0) {
    elements.completedQuests.append(createEmptyState(
      "empty-state empty-state--history",
      "達成したクエストはまだありません。1つクリアすると、ここに冒険の記録が残ります。"
    ));
    return;
  }

  sortedQuests.forEach((quest) => {
    const fragment = elements.completedTemplate.content.cloneNode(true);
    const date = fragment.querySelector(".history-card__date");
    const title = fragment.querySelector(".history-card__title");
    const description = fragment.querySelector(".history-card__description");

    date.textContent = `達成日: ${formatDate(quest.completedAt)}`;
    title.textContent = quest.title;
    description.textContent = quest.description || "説明なし";

    elements.completedQuests.append(fragment);
  });
}

function setFormMessage(message) {
  elements.formMessage.textContent = message;
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(date);
}

function createEmptyState(className, text) {
  const div = document.createElement("div");
  div.className = className;
  div.textContent = text;
  return div;
}

function randomTiltForQuest(id) {
  let total = 0;
  for (let index = 0; index < id.length; index += 1) {
    total += id.charCodeAt(index);
  }

  return ((total % 7) - 3) * 0.55;
}

function calculateLevel(completedCount) {
  let level = 1;

  while (completedCount >= getRequiredCompletionsForLevel(level + 1)) {
    level += 1;
  }

  return level;
}

function getRequiredCompletionsForLevel(level) {
  if (level <= 1) {
    return 0;
  }

  let total = 0;
  for (let currentLevel = 1; currentLevel < level; currentLevel += 1) {
    total += getQuestsNeededBetweenLevels(currentLevel);
  }
  return total;
}

function getQuestsNeededBetweenLevels(level) {
  return 3 + Math.floor((level - 1) * 1.5);
}

function getLevelProgress(completedCount, level) {
  const currentLevelStart = getRequiredCompletionsForLevel(level);
  const nextLevelStart = getRequiredCompletionsForLevel(level + 1);
  const requiredForNextLevel = nextLevelStart - currentLevelStart;
  const completedWithinLevel = completedCount - currentLevelStart;
  const progressPercent = Math.min(100, (completedWithinLevel / requiredForNextLevel) * 100);

  return {
    completedWithinLevel,
    requiredForNextLevel,
    progressPercent
  };
}
