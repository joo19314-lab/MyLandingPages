const tripCards = document.querySelector("#tripCards");
const eventList = document.querySelector("#eventList");
const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");
const quickContactForm = document.querySelector("#quickContactForm");
const formNote = document.querySelector("#formNote");
const translateButton = document.querySelector("#translateButton");
const translateMenu = document.querySelector("#translateMenu");

function renderTrips() {
  if (!tripCards) return;

  tripCards.innerHTML = trips.map((trip) => `
    <article class="trip-card">
      <img src="${trip.image}" alt="${trip.name}">
      <div class="trip-body">
        <h3>${trip.name}</h3>
        <p>${trip.schedule}</p>
        <div class="trip-meta">
          <span>출발일: ${trip.date}</span>
          <span>출발 장소: ${trip.departure}</span>
        </div>
        <div class="price">${trip.price}</div>
        <a class="button primary" href="reservation.html?product=${trip.id}">예약 신청</a>
      </div>
    </article>
  `).join("");
}

function renderEvents() {
  if (!eventList) return;

  eventList.innerHTML = events.map((event) => `
    <article class="event-item">
      <div>
        <h3>${event.title}</h3>
        <p>${event.date} · ${event.venue}</p>
        <p>${event.from}</p>
      </div>
      <strong>${event.price}</strong>
    </article>
  `).join("");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
  translateMenu?.classList.remove("open");
  translateButton?.setAttribute("aria-expanded", "false");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "메뉴 열기");
  });
});

translateButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  const isOpen = translateMenu.classList.toggle("open");
  translateButton.setAttribute("aria-expanded", String(isOpen));
  navLinks?.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
});

translateMenu?.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    translateMenu.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    translateButton.querySelector("span:last-child").textContent = button.textContent;
    translateMenu.classList.remove("open");
    translateButton.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".translate-wrap")) {
    translateMenu?.classList.remove("open");
    translateButton?.setAttribute("aria-expanded", "false");
  }
});

quickContactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(quickContactForm);
  const inquiry = Object.fromEntries(formData.entries());
  localStorage.setItem("bustago_quick_inquiry", JSON.stringify(inquiry));
  formNote.textContent = "문의가 임시 저장되었습니다. 담당자가 확인 후 연락드리는 흐름으로 연결됩니다.";
  quickContactForm.reset();
});

renderTrips();
renderEvents();
