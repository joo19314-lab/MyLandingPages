const tripCards = document.querySelector("#tripCards");
const eventList = document.querySelector("#eventList");
const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");
const quickContactForm = document.querySelector("#quickContactForm");
const formNote = document.querySelector("#formNote");
const translateButton = document.querySelector("#translateButton");
const translateMenu = document.querySelector("#translateMenu");
const quickContactSubmit = quickContactForm?.querySelector("button[type='submit']");
const SUPABASE_URL = "https://apklfijqqnzonzeyvfje.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwa2xmaWpxcW56b256ZXl2ZmplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3NTAzNDAsImV4cCI6MjA5NzMyNjM0MH0._jroQuX-7SGVxs_0mOQtltdmYAcvhZzQ1nEqnTGoR-Y";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

    const lang = button.dataset.lang;

    const select = document.querySelector(".goog-te-combo");

    if (select) {
      select.value = lang;
      select.dispatchEvent(new Event("change"));
    }

    translateMenu.querySelectorAll("button")
      .forEach((item) => item.classList.remove("active"));

    button.classList.add("active");

    translateButton.querySelector("span:last-child").textContent =
      button.textContent;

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

quickContactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    formNote.textContent = "신청 기능을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.";
    return;
  }

  const formData = new FormData(quickContactForm);
  const inquiry = {
    name: formData.get("name").trim(),
    phone: formData.get("phone").trim(),
    travel_date: formData.get("date"),
    people: Number(formData.get("people")),
    departure: formData.get("from").trim(),
    destination: formData.get("to").trim(),
  };

  quickContactSubmit.disabled = true;
  formNote.textContent = "문의 내용을 저장하는 중입니다...";

  const { error } = await supabaseClient
    .from("charter_inquiries")
    .insert(inquiry);

  quickContactSubmit.disabled = false;

  if (error) {
    console.error(error);
    formNote.textContent = "문의 저장에 실패했습니다. 입력 내용을 확인하고 다시 시도해주세요.";
    return;
  }

  formNote.textContent = "문의가 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.";
  quickContactForm.reset();
});

renderTrips();
renderEvents();
async function updateAuthUI() {
  if (!supabaseClient) return;

  const {
    data: { session },
  } = await supabaseClient.auth.getSession();

  const loginButton = document.getElementById("loginButton");

  if (!loginButton) return;

  if (session) {
    const userName =
      session.user.user_metadata?.name || "회원";

    loginButton.textContent = `${userName} 님 ▼`;
    loginButton.href = "#";
  }
}

updateAuthUI();
const loginButton = document.getElementById("loginButton");
const userMenu = document.getElementById("userMenu");
const logoutButton = document.getElementById("logoutButton");

loginButton?.addEventListener("click", (e) => {
  if (loginButton.textContent.includes("님")) {
    e.preventDefault();
    userMenu?.classList.toggle("open");
  }
});

logoutButton?.addEventListener("click", async () => {
  const ok = confirm("로그아웃 하시겠습니까?");

  if (!ok) return;

  await supabaseClient.auth.signOut();

  alert("로그아웃 되었습니다.");
  location.reload();
});