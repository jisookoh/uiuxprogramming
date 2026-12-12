const $themeButton = document.querySelector("#theme-button");
const $themeIcon = document.querySelector("#theme-icon");
const $tabs = document.querySelectorAll(".tab");
const $panels = document.querySelectorAll(".panel");
const $historyImages = document.querySelectorAll(".history-image");
const $historyImageDialog = document.querySelector("#history-image-dialog");
const $historyLargeImage = document.querySelector("#history-large-image");
const $historyImageClose = document.querySelector("#history-image-close");

$themeButton.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  $themeIcon.src = isDark
    ? "./assets/icons/sun.svg"
    : "./assets/icons/moon.svg";
  const nextTheme = isDark ? "라이트 모드로 변경" : "다크 모드로 변경";
  $themeButton.setAttribute("aria-label", nextTheme);
  $themeButton.title = nextTheme;
});

$tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    $tabs.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-selected", "false");
    });
    $panels.forEach((panel) => {
      panel.classList.remove("is-active");
      panel.hidden = true;
    });

    const $panel = document.querySelector(tab.dataset.target);
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    $panel.classList.add("is-active");
    $panel.hidden = false;
  });
});

$historyImages.forEach((image) => {
  image.setAttribute("aria-label", `${image.alt} 크게 보기`);
  image.addEventListener("click", () => {
    $historyLargeImage.src = image.src;
    $historyLargeImage.alt = image.alt;
    $historyImageDialog.showModal();
  });
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      image.click();
    }
  });
});

$historyImageClose.addEventListener("click", () => {
  $historyImageDialog.close();
});

const $openMessageButton = document.querySelector("#open-message-button");
const $draftReminder = document.querySelector("#draft-reminder");
const $draftChoiceDialog = document.querySelector("#draft-choice-dialog");
const $draftChoiceClose = document.querySelector("#draft-choice-close");
const $draftContinue = document.querySelector("#draft-continue");
const $draftRestart = document.querySelector("#draft-restart");
const $agreeCheck = document.querySelector("#agree-check");
const $agreeNext = document.querySelector("#agree-next");
const $sendMessageDialog = document.querySelector("#send-message-dialog");
const $sendMessageCancel = document.querySelector("#send-message-cancel");
const $dialogCloseButton = document.querySelector("#dialog-close-button");
const $form = document.querySelector("#send-message-flow");
const $flowSteps = $form.querySelectorAll(".step");
const $progress = $form.querySelector(".progress");
const $progressItems = $form.querySelectorAll(".progress__item");
const $guestbookList = document.querySelector("#guestbook-list");
const $saveButton = document.querySelector("#finish-button");
const $submitStatus = document.querySelector("#submit-status");
const $completeMessage = document.querySelector("#complete-message");
let isSubmitting = false;
let currentStep = 0;

const $nicknameInput = document.querySelector("#flow-nickname");
const $nicknameError = document.querySelector("#nickname-error");
const $nicknameNext = document.querySelector("#nickname-next");
const $relationInputs = document.querySelectorAll('input[name="relation"]');
const $relationError = document.querySelector("#relation-error");
const $detailRelation = document.querySelector("#detail-relation");
const $otherRelation = document.querySelector("#other-relation");
const $detailError = document.querySelector("#detail-error");
const $messagesField = document.querySelector("#messages-field");
const $messageInput = document.querySelector("#congratulation-message");
const $messageHelper = document.querySelector("#message-helper");
const $messageCount = document.querySelector("#message-count");
const $messageError = document.querySelector("#message-error");

const navLinks = document.querySelectorAll(".main-nav a");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const filterButtons = document.querySelectorAll(".filter-button");
let currentFilter = "all";

const GUESTBOOK_STORAGE_KEY = "wedding-guestbook-entries";
const GUESTBOOK_LIKES_KEY = "wedding-guestbook-likes";
let guestbookLikes;
try {
  const savedLikes = JSON.parse(
    localStorage.getItem(GUESTBOOK_LIKES_KEY) ?? "[]",
  );
  guestbookLikes = Array.isArray(savedLikes) ? savedLikes : [];
} catch (error) {
  guestbookLikes = [];
}
const formData = {};
let guestbookEntries = loadGuestbookEntries();

const emptyState = document.createElement("li");
const emptyTitle = document.createElement("h3");
const emptyDescription = document.createElement("p");
const emptyAction = document.createElement("button");

emptyState.className = "guestbook-empty";
emptyState.style.cssText =
  "list-style:none;text-align:center;padding:32px 16px;";
emptyState.hidden = true;
emptyAction.type = "button";
emptyAction.className = "small-button";
emptyAction.textContent = "방명록 남기기";
emptyAction.addEventListener("click", () => $openMessageButton.click());
emptyState.append(emptyTitle, emptyDescription, emptyAction);
$guestbookList.append(emptyState);

function showStep(index) {
  currentStep = index;
  $flowSteps.forEach((step, i) => {
    step.hidden = i !== index;
  });

  $progress.hidden = index === 0 || index === 5;
  $progressItems.forEach((item, i) => {
    item.classList.toggle("is-active", i === index - 1);
    item.classList.toggle("is-complete", i < index - 1);
  });

  if (currentStep <= 3) saveDraft();
}

function updateMessageExperience() {
  const length = $messageInput.value.length;
  const valid = $messageInput.value.trim().length >= 10 && length <= 300;
  const hasError = $messageInput.getAttribute("aria-invalid") === "true";

  $messageCount.textContent = `${length} / 300자`;
  $messagesField.classList.toggle("has-error", hasError);
  $messagesField.classList.toggle("is-valid", valid && !hasError);
  $messageHelper.textContent = hasError
    ? "축하 메시지 입력 조건을 다시 확인해 주세요."
    : valid
      ? "입력 조건을 충족했습니다."
      : "10자 이상 300자 이하로 입력해 주세요.";
}

function validateMessage() {
  const message = $messageInput.value.trim();

  if (!message) {
    $messageError.textContent = "축하 메시지를 입력해 주세요.";
    $messageInput.setAttribute("aria-invalid", "true");
    updateMessageExperience();
    $messageInput.focus();
    return false;
  }

  if (message.length < 10) {
    $messageError.textContent = "축하 메시지는 10자 이상 입력해 주세요.";
    $messageInput.setAttribute("aria-invalid", "true");
    updateMessageExperience();
    $messageInput.focus();
    return false;
  }

  $messageError.textContent = "";
  $messageInput.removeAttribute("aria-invalid");
  $messageInput.classList.remove("has-error");
  updateMessageExperience();
  return true;
}

function handleAgreeChange() {
  $agreeNext.disabled = !$agreeCheck.checked;
}

function validateNickname() {
  const nickname = $nicknameInput.value.trim();

  if (!nickname) {
    $nicknameError.textContent = "이름 또는 닉네임을 입력해 주세요.";
    $nicknameInput.setAttribute("aria-invalid", "true");
    $nicknameInput.classList.add("has-error");
    $nicknameInput.focus();
    return false;
  }

  formData.nickname = nickname;
  $nicknameError.textContent = "";
  $nicknameInput.removeAttribute("aria-invalid");
  $nicknameInput.classList.remove("has-error");
  return true;
}

function validateRelation() {
  const $relation = document.querySelector('input[name="relation"]:checked');

  if (!$relation) {
    $relationError.textContent = "신랑 또는 신부를 선택해 주세요.";
    $relationInputs[0].setAttribute("aria-invalid", "true");
    $relationInputs[0].focus();
    return false;
  }

  if (!$detailRelation.value) {
    $relationError.textContent = "";
    $detailError.textContent = "세부 관계를 선택해 주세요.";
    $detailRelation.setAttribute("aria-invalid", "true");
    $detailRelation.focus();
    return false;
  }

  const isOpenOther = $detailRelation.value === "기타";

  if (isOpenOther && !$otherRelation.value.trim()) {
    $detailError.textContent = "기타 관계를 입력해 주세요.";
    $otherRelation.setAttribute("aria-invalid", "true");
    $otherRelation.focus();
    return false;
  }

  formData.relation = $relation.value;
  formData.detailRelation =
    $detailRelation.value === "기타"
      ? $otherRelation.value.trim()
      : $detailRelation.value;

  $relationInputs[0].removeAttribute("aria-invalid");
  $detailRelation.removeAttribute("aria-invalid");
  $otherRelation.removeAttribute("aria-invalid");
  $relationError.textContent = $detailError.textContent = "";
  return true;
}

function updateMessageSummary() {
  formData.message = $messageInput.value.trim();
  document.querySelector("#summary-nickname").textContent = formData.nickname;
  document.querySelector("#summary-relation").textContent = formData.relation;
  document.querySelector("#summary-detail-relation").textContent =
    formData.detailRelation;
  document.querySelector("#summary-message").textContent = formData.message;
}

$agreeCheck.addEventListener("change", handleAgreeChange);

function openMessageFlow() {
  if (currentStep === 4) showStep(3);
  $sendMessageDialog.showModal();
  if (currentStep === 0) $agreeCheck.focus();
  if (currentStep === 1) $nicknameInput.focus();
  if (currentStep === 2) $relationInputs[0].focus();
  if (currentStep === 3) $messageInput.focus();
}

$openMessageButton.addEventListener("click", () => {
  if (currentStep === 5) resetMessageFlow();

  if (hasDraftInput(getDraftValue())) {
    $draftChoiceDialog.showModal();
    $draftContinue.focus();
  } else {
    openMessageFlow();
  }
});

$draftChoiceClose.addEventListener("click", () => {
  $draftChoiceDialog.close();
});

$draftContinue.addEventListener("click", () => {
  $draftChoiceDialog.close();
  openMessageFlow();
});

$draftRestart.addEventListener("click", () => {
  if (isSubmitting) return;
  restartMessageFlow();
  $draftChoiceDialog.close();
  openMessageFlow();
});

$sendMessageCancel.addEventListener("click", () => {
  $sendMessageDialog.close();
});

$dialogCloseButton.addEventListener("click", () => {
  $sendMessageDialog.close();
});

$agreeNext.addEventListener("click", () => {
  if (!$agreeCheck.checked) return;
  showStep(1);
  $nicknameInput.focus();
});

$nicknameNext.addEventListener("click", () => {
  if (validateNickname()) {
    showStep(2);
  }
});

$detailRelation.addEventListener("change", () => {
  const isOther = $detailRelation.value === "기타";
  $otherRelation.hidden = !isOther;
  $otherRelation.setAttribute("aria-expanded", String(isOther));
  $otherRelation.disabled = !isOther;

  if (!isOther) $otherRelation.value = "";
});

document
  .querySelector("#option-prev")
  .addEventListener("click", () => showStep(1));

document.querySelector("#option-next").addEventListener("click", () => {
  if (validateRelation()) {
    showStep(3);
    $messageInput.focus();
  }
});

$messageInput.addEventListener("input", () => {
  if ($messageInput.getAttribute("aria-invalid") === "true") {
    validateMessage();
  } else {
    updateMessageExperience();
  }
});

updateMessageExperience();

document
  .querySelector("#message-prev")
  .addEventListener("click", () => showStep(2));

document.querySelector("#message-next").addEventListener("click", () => {
  if (validateMessage()) {
    updateMessageSummary();
    showStep(4);
  }
});

function setSubmitState(state, message) {
  isSubmitting = state === "loading";
  $form.setAttribute("aria-busy", String(isSubmitting));
  $saveButton.disabled = isSubmitting;
  $saveButton.textContent = isSubmitting ? "등록하는 중..." : "방명록 등록하기";
  $submitStatus.textContent = message;
  $submitStatus.classList.toggle("is-success", state === "success");
  $submitStatus.classList.toggle("has-error", state === "error");
}

function resetMessageFlow() {
  setSubmitState("idle", "");
  $agreeCheck.checked = false;
  handleAgreeChange();
  $nicknameInput.value = $messageInput.value = $otherRelation.value = "";
  $detailRelation.value = "";
  $relationInputs.forEach((input) => (input.checked = false));
  $otherRelation.hidden = true;
  $otherRelation.disabled = true;
  $otherRelation.setAttribute("aria-expanded", "false");
  $form.querySelectorAll("[aria-invalid]").forEach((input) => {
    input.removeAttribute("aria-invalid");
  });
  document
    .querySelectorAll(".error-message")
    .forEach((error) => (error.textContent = ""));
  document
    .querySelectorAll(".has-error")
    .forEach((input) => input.classList.remove("has-error"));
  $messageInput.removeAttribute("aria-invalid");
  $messagesField.classList.remove("is-valid", "is-error");
  updateMessageExperience();
  setSubmitState("idle", "");
  document
    .querySelectorAll(".summary-list strong")
    .forEach((item) => (item.textContent = ""));
  Object.keys(formData).forEach((key) => delete formData[key]);
  updateMessageExperience();
  showStep(0);
}

document.querySelector("#summary-prev").addEventListener("click", () => {
  showStep(1);
  $nicknameInput.focus();
});

function loadGuestbookEntries() {
  try {
    const savedEntries = JSON.parse(
      localStorage.getItem(GUESTBOOK_STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(savedEntries) ? savedEntries : [];
  } catch (error) {
    return [];
  }
}

const draftKey = "draft-v1";
const draftStatus = document.querySelector("#draft-status");

function getDraftValue() {
  const $relation = document.querySelector('input[name="relation"]:checked');
  return {
    agree: $agreeCheck.checked,
    nickname: $nicknameInput.value,
    relation: $relation ? $relation.value : "",
    detailRelation: $detailRelation.value,
    otherRelation: $otherRelation.value,
    message: $messageInput.value,
    step: currentStep,
  };
}

function hasDraftInput(draft) {
  return Boolean(
    draft.agree || draft.nickname || draft.relation || draft.detailRelation ||
      draft.otherRelation || draft.message,
  );
}

function clearDraft() {
  try {
    sessionStorage.removeItem(draftKey);
  } catch (error) {
    // 저장소를 사용할 수 없는 경우
  }
  draftStatus.textContent = "";
  $draftReminder.hidden = true;
}

function saveDraft() {
  const draft = getDraftValue();

  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }

  $draftReminder.hidden = false;
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));

    const savedMessage = "작성 내용을 임시 보관했어요.";

    if (draftStatus.textContent !== savedMessage) {
      draftStatus.textContent = savedMessage;
    }
  } catch {
    draftStatus.textContent =
      "임시 보관을 사용할 수 없어요. 새로고침 전에 등록해 주세요.";
  }
}

function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));

    if (!draft || typeof draft.nickname !== "string") return null;

    return draft;
  } catch {
    return null;
  }
}

function restoreDraft() {
  const draft = readDraft();

  if (!draft || !hasDraftInput(draft)) return;

  $agreeCheck.checked = draft.agree === true;
  handleAgreeChange();
  $nicknameInput.value = draft.nickname.slice(0, 10);
  $relationInputs.forEach((input) => {
    input.checked = input.value === draft.relation;
  });
  $detailRelation.value = draft.detailRelation || "";
  const isOther = $detailRelation.value === "기타";
  $otherRelation.hidden = !isOther;
  $otherRelation.disabled = !isOther;
  $otherRelation.setAttribute("aria-expanded", String(isOther));
  $otherRelation.value = String(draft.otherRelation || "").slice(0, 20);
  $messageInput.value = String(draft.message || "").slice(0, 300);
  updateMessageExperience();

  formData.nickname = $nicknameInput.value.trim();
  formData.relation = draft.relation || "";
  formData.detailRelation = isOther
    ? $otherRelation.value.trim()
    : $detailRelation.value;

  const step = Number.isInteger(draft.step) && draft.step >= 0 && draft.step <= 3
    ? draft.step
    : 0;
  showStep(step);
}

restoreDraft();

$form.addEventListener("input", saveDraft);
$form.addEventListener("change", saveDraft);

function restartMessageFlow() {
  clearDraft();
  resetMessageFlow();
}

function saveGuestbookEntries() {
  try {
    localStorage.setItem(
      GUESTBOOK_STORAGE_KEY,
      JSON.stringify(guestbookEntries),
    );
    return true;
  } catch (error) {
    return false;
  }
}

function addGuestbookItem(guestbookEntry) {
  const $item = document.createElement("li");
  const $meta = document.createElement("div");
  const $metaInfo = document.createElement("div");
  const $nickname = document.createElement("strong");
  const $relation = document.createElement("span");
  const $createdDate = document.createElement("time");
  const $message = document.createElement("p");
  const createdAt = new Date(guestbookEntry.createdAt);
  const hasCreatedAt = !Number.isNaN(createdAt.getTime());

  $item.className = "guestbook-item";
  $item.dataset.guestbookEntry = guestbookEntry.id;
  $item.dataset.likeId = `entry-${guestbookEntry.id}`;
  $meta.className = "guestbook-meta";
  $metaInfo.className = "guestbook-meta-info";
  $nickname.textContent = guestbookEntry.nickname;
  $relation.textContent = `${guestbookEntry.relation} · ${guestbookEntry.detailRelation}`;
  $message.textContent = guestbookEntry.message;

  $metaInfo.append($relation);

  if (hasCreatedAt) {
    $createdDate.className = "guestbook-date";
    $createdDate.dateTime = guestbookEntry.createdAt;
    $createdDate.textContent = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(createdAt);
    $metaInfo.append($createdDate);
  }

  $meta.append($nickname, $metaInfo);
  $item.append($meta, $message, createLikeButton($item.dataset.likeId));
  $guestbookList.append($item);
}

function createLikeButton(id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "guestbook-like";
  button.dataset.likeId = id;
  updateLikeButton(button);
  button.addEventListener("click", () => {
    const index = guestbookLikes.indexOf(id);

    if (index === -1) {
      guestbookLikes.push(id);
    } else {
      guestbookLikes.splice(index, 1);
    }

    updateLikeButton(button);
    try {
      localStorage.setItem(GUESTBOOK_LIKES_KEY, JSON.stringify(guestbookLikes));
    } catch {}
  });
  return button;
}

function updateLikeButton(button) {
  const liked = guestbookLikes.indexOf(button.dataset.likeId) !== -1;
  button.classList.toggle("is-liked", liked);
  button.setAttribute("aria-pressed", String(liked));
  button.textContent = liked ? "♥ 좋아요" : "♡ 좋아요";
}

document.querySelectorAll(".guestbook-item[data-like-id]").forEach((item) => {
  item.append(createLikeButton(item.dataset.likeId));
});

function updateCurrentNav() {
  const currentHash = window.location.hash;

  navLinks.forEach((link) => {
    const current = currentHash
      ? link.getAttribute("href") === currentHash
      : link === navLinks[0];

    link.classList.toggle("is-current", current);

    if (current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const currentLink = document.querySelector(
    '.main-nav a[aria-current="page"]',
  );
  const pageName = currentLink ? currentLink.textContent.trim() : "홈";
  document.title = pageName + " | 모바일 청첩장";
}

window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");

  menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !mainNav.classList.contains("is-open")) return;

  mainNav.classList.remove("is-open");
  menuToggle.textContent = "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.focus();
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.textContent = "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth <= 700) return;

  mainNav.classList.remove("is-open");
  menuToggle.textContent = "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", "false");
});

function getVisibleGuestbook() {
  return guestbookEntries.filter((guestbook) => {
    if (currentFilter === "all") return true;
    return guestbook.relation === (currentFilter === "male" ? "신랑" : "신부");
  });
}

function renderGuestbookEntries() {
  const visibleGuestbook = getVisibleGuestbook();

  $guestbookList
    .querySelectorAll("[data-guestbook-entry]")
    .forEach((item) => item.remove());

  let visibleCount = visibleGuestbook.length;

  $guestbookList
    .querySelectorAll(".guestbook-item:not([data-guestbook-entry])")
    .forEach((item) => {
      const relation =
        item.querySelector(".guestbook-meta span")?.textContent ?? "";

      const visible =
        currentFilter === "all" ||
        relation.startsWith(currentFilter === "male" ? "신랑" : "신부");

      item.style.display = visible ? "" : "none";
      if (visible) visibleCount++;
    });

  visibleGuestbook.forEach(addGuestbookItem);

  const isEmpty = visibleCount === 0;
  const selected = currentFilter === "male" ? "신랑" : "신부";

  emptyTitle.textContent =
    currentFilter === "all"
      ? "아직 작성된 방명록이 없어요."
      : `${selected}에게 남긴 방명록이 없어요.`;

  emptyDescription.textContent = "첫 번째 축하 메시지를 남겨주세요.";
  emptyState.hidden = !isEmpty;
  emptyState.style.display = isEmpty ? "" : "none";
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderGuestbookEntries();

    const count = getVisibleGuestbook().length;
    const filterName = button.textContent.trim();
    emptyDescription.textContent =
      count > 0
        ? `${filterName} 지인이 남긴 방명록이 ${count}개가 표시됩니다.`
        : `${filterName} 방명록이 없습니다. 다른 조건을 선택해 보세요.`;
  });
});

function saveCurrentGuestbookEntry() {
  const guestbookEntry = {
    id:
      typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    ...formData,
    cancelled: false,
    createdAt: new Date().toISOString(),
  };

  guestbookEntries.unshift(guestbookEntry);
  if (!saveGuestbookEntries()) {
    guestbookEntries.shift();
    return false;
  }

  clearDraft();
  currentFilter = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderGuestbookEntries();
  $completeMessage.textContent = `${guestbookEntry.nickname}님의 축하 메시지가 방명록에 등록되었습니다.`;
  return true;
}

renderGuestbookEntries();

$form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (currentStep === 1) {
    if (validateNickname()) showStep(2);
    return;
  }

  if (currentStep === 2) {
    if (validateRelation()) {
      showStep(3);
      $messageInput.focus();
    }
    return;
  }

  if (currentStep === 3) {
    if (validateMessage()) {
      updateMessageSummary();
      showStep(4);
    }
    return;
  }

  if (currentStep !== 4 || isSubmitting) return;

  if (!validateMessage()) {
    showStep(3);
    $messageInput.focus();
    return;
  }

  setSubmitState("loading", "방명록을 등록하는 중입니다.");

  window.setTimeout(() => {
    if (!saveCurrentGuestbookEntry()) {
      setSubmitState(
        "error",
        "등록하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.",
      );
      return;
    }

    setSubmitState("success", "방명록 등록이 완료되었습니다.");
    showStep(5);
  }, 600);
});

document
  .querySelector("#guestbook-close-button")
  .addEventListener("click", () => {
    $sendMessageDialog.close();
  });
