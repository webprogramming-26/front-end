(() => {
  // 시연용 대화입니다. 메시지와 약속은 현재 브라우저에만 저장합니다.
  const storageKey = "shungbook.demoChats";
  const requested = getProduct(new URLSearchParams(location.search).get("productId"));
  const products = [requested, getProduct(2), getProduct(8)]
    .filter((book, index, list) => book && list.findIndex((item) => item?.id === book.id) === index);
  let activeId = String(products[0]?.id || "");
  let saved = {};
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && typeof data === "object" && !Array.isArray(data)) saved = data;
  } catch { /* 저장 내역이 없으면 예시 대화로 시작합니다. */ }
  const rooms = document.getElementById("chatRooms");
  const messages = document.getElementById("chatMessages");
  const dialog = document.getElementById("appointmentDialog");
  const form = document.getElementById("appointmentForm");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  function localDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  form.elements.date.min = localDate(new Date());
  function state() {
    if (!saved[activeId]) saved[activeId] = {
      messages: [
        { mine: true, text: "안녕하세요! 책 아직 판매 중인가요?" },
        { mine: false, text: "네! 앞부분에 연필 필기가 조금 있어요." },
        { mine: true, text: "교내에서 거래 가능할까요?" }
      ],
      appointment: { date: localDate(tomorrow), time: "15:00", building: "정보과학관", spot: "1층 로비", confirmed: false }
    };
    return saved[activeId];
  }
  function persist() {
    const error = document.getElementById("chatError");
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      error.hidden = true;
    } catch {
      error.textContent = "현재 화면에는 반영했지만, 브라우저에 저장하지 못했어요.";
      error.hidden = false;
    }
  }
  function appointmentText(appointment) {
    const date = new Date(`${appointment.date}T${appointment.time}`);
    return date.toLocaleString("ko-KR", { month: "long", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit" });
  }
  function renderMessages() {
    const chat = state();
    messages.replaceChildren();
    const date = document.createElement("p");
    date.className = "chat-date";
    date.textContent = new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
    messages.append(date);
    chat.messages.forEach((message) => {
      const bubble = document.createElement("p");
      bubble.className = "message-bubble" + (message.mine ? " mine" : "");
      bubble.textContent = message.text;
      messages.append(bubble);
    });
    const a = chat.appointment;
    if (a) {
      const card = document.createElement("article");
      card.className = "appointment-card";
      card.innerHTML = `<span class="appointment-label${a.confirmed ? " confirmed" : ""}">${a.confirmed ? "약속 확정" : "약속 제안"}</span><h3>${escapeHTML(a.building)}에서 만나요</h3><p>${escapeHTML(appointmentText(a))}</p><p class="muted">${escapeHTML(a.building)} ${escapeHTML(a.spot)}</p><div class="appointment-actions"><button class="btn-outline" type="button" data-action="change">약속 변경</button><button class="${a.confirmed ? "btn-outline" : "btn-primary"}" type="button" data-action="${a.confirmed ? "cancel" : "accept"}">${a.confirmed ? "약속 취소" : "이 약속 수락하기"}</button></div>`;
      messages.append(card);
    }
    messages.scrollTop = messages.scrollHeight;
  }
  function render() {
    const book = getProduct(activeId);
    if (!book) {
      messages.textContent = "대화할 상품이 없어요. 전공책 목록에서 상품을 선택해 주세요.";
      document.getElementById("messageForm").hidden = true;
      return;
    }
    document.getElementById("roomCount").textContent = products.length;
    rooms.innerHTML = products.map((item) => `<button class="room-button" type="button" data-id="${escapeHTML(item.id)}" aria-current="${String(item.id) === activeId}"><span class="room-summary"><img src="${escapeHTML(productImages(item, IMG)[0])}" alt="" /><span><strong>${escapeHTML(item.seller || "책읽는숭실인")}</strong><small>${escapeHTML(item.title)}</small></span></span><p>책 상태와 거래 장소를 이야기해 보세요.</p></button>`).join("");
    document.getElementById("chatSeller").textContent = book.seller || "책읽는숭실인";
    document.getElementById("chatDepartment").textContent = book.dept;
    const product = document.getElementById("chatProduct");
    product.href = "detail.html?id=" + encodeURIComponent(book.id);
    product.innerHTML = `<img src="${escapeHTML(productImages(book, IMG)[0])}" alt="" /><span><strong>${escapeHTML(book.title)}</strong><b>${won(book.price)}</b></span><span class="badge ${book.status}">${STATUS[book.status]}</span>`;
    document.getElementById("appointmentProduct").innerHTML = `<img src="${escapeHTML(productImages(book, IMG)[0])}" alt="" /><span><strong>${escapeHTML(book.title)}</strong><small>${won(book.price)}</small></span>`;
    renderMessages();
  }
  function openAppointment() {
    const a = state().appointment;
    form.reset();
    form.elements.date.value = localDate(tomorrow);
    if (a) ["date", "time", "building", "spot"].forEach((key) => form.elements[key].value = a[key]);
    dialog.showModal();
  }
  rooms.addEventListener("click", (event) => {
    const button = event.target.closest("[data-id]");
    if (!button) return;
    activeId = button.dataset.id;
    history.replaceState(null, "", "?productId=" + encodeURIComponent(activeId));
    render();
  });
  document.getElementById("messageForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("messageInput");
    const text = input.value.trim();
    if (!text) return;
    state().messages.push({ mine: true, text });
    persist();
    input.value = "";
    renderMessages();
    input.focus();
  });
  messages.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "change") return openAppointment();
    if (action === "accept") state().appointment.confirmed = true;
    else if (action === "cancel") state().appointment = null;
    else return;
    persist();
    renderMessages();
  });
  document.getElementById("openAppointment").onclick = openAppointment;
  document.getElementById("closeAppointment").onclick = () => dialog.close();
  document.getElementById("cancelAppointment").onclick = () => dialog.close();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    if (!values.spot.trim()) return form.elements.spot.focus();
    state().appointment = { ...values, spot: values.spot.trim(), confirmed: false };
    persist();
    dialog.close();
    renderMessages();
  });
  render();
})();
