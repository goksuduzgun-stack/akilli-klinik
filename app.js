"use strict";

const departments = [
  {
    id: "burun", name: "Burun estetiği", doctors: [
      { id: "elif-arin", name: "Dr. Elif Arın", days: [1, 2, 3, 4, 5], hours: ["09:00", "09:30", "10:00", "11:30", "14:00", "14:30"] },
      { id: "mert-kaya", name: "Dr. Mert Kaya", days: [1, 3, 5], hours: ["10:30", "11:00", "13:00", "13:30", "15:30"] }
    ]
  },
  {
    id: "cene", name: "Çene ve yüz hattı", doctors: [
      { id: "deniz-soyer", name: "Dr. Deniz Soyer", days: [1, 2, 4], hours: ["09:30", "10:30", "13:30", "14:30", "16:00"] },
      { id: "ece-tuna", name: "Dr. Ece Tuna", days: [2, 3, 5], hours: ["09:00", "10:00", "11:00", "13:00", "15:00"] }
    ]
  },
  {
    id: "goz", name: "Göz çevresi estetiği", doctors: [
      { id: "ada-koral", name: "Dr. Ada Koral", days: [1, 2, 4], hours: ["09:00", "09:30", "11:00", "14:30", "15:30"] },
      { id: "emir-demir", name: "Dr. Emir Demir", days: [2, 3, 5], hours: ["10:00", "11:30", "13:30", "15:00", "16:00"] }
    ]
  },
  {
    id: "cilt", name: "Cilt estetiği", doctors: [
      { id: "selin-yilmaz", name: "Dr. Selin Yılmaz", days: [1, 3, 5], hours: ["09:00", "10:30", "13:00", "14:30", "16:30"] },
      { id: "arda-aydin", name: "Dr. Arda Aydın", days: [2, 4, 5], hours: ["10:00", "11:30", "14:00", "15:00", "16:00"] }
    ]
  }
];

const byId = (id) => document.getElementById(id);
const storageKey = "akilli-klinik-randevular-v1";
const dateLabel = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric", month: "long", weekday: "long", year: "numeric"
});
const form = byId("booking-form");
const departmentSelect = byId("department");
const doctorSelect = byId("doctor");
const dateSelect = byId("date");
const timeField = byId("time-field");
const times = byId("times");
const submit = byId("submit");
const feedback = byId("feedback");
const reservationStatus = byId("reservation-status");
const reservationList = byId("reservation-list");
const quickDate = byId("quick-date");
let confirmedAppointment = null;

function readReservations() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (!Array.isArray(saved)) throw new Error("Geçersiz randevu kaydı");
  return saved;
}

function writeReservations(reservations) {
  localStorage.setItem(storageKey, JSON.stringify(reservations));
}

function updateReservations(update) {
  if (navigator.locks) return navigator.locks.request(storageKey, update);
  return update();
}

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function appointmentTime(date, hour) {
  return new Date(date + "T" + hour + ":00");
}

function schedule(doctor) {
  const dates = [];
  const now = new Date();
  for (let offset = 0; offset < 30; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const key = dateKey(day);
    if (doctor.days.includes(day.getDay()) && doctor.hours.some((hour) => appointmentTime(key, hour) > now)) {
      dates.push({ value: key, label: dateLabel.format(day) });
    }
  }
  return dates;
}

function selectedDepartment() {
  return departments.find((department) => department.id === departmentSelect.value);
}

function selectedDoctor() {
  return selectedDepartment()?.doctors.find((doctor) => doctor.id === doctorSelect.value);
}

function resetOptions(select, placeholder, options) {
  select.replaceChildren(new Option(placeholder, ""));
  for (const option of options) select.add(new Option(option.label, option.value));
  select.disabled = options.length === 0;
}

function available(doctor, date, hour, reservations) {
  return doctor.hours.includes(hour)
    && schedule(doctor).some((day) => day.value === date)
    && appointmentTime(date, hour) > new Date()
    && !reservations.some((entry) => entry.doctorId === doctor.id && entry.date === date && entry.hour === hour);
}

function showFeedback(text, error = false) {
  feedback.textContent = text;
  feedback.hidden = !text;
  feedback.classList.toggle("error", error);
}

function renderTimes() {
  const previous = form.elements.time?.value || times.querySelector(":checked")?.value;
  const doctor = selectedDoctor();
  const date = dateSelect.value;
  timeField.hidden = !doctor || !date;
  times.replaceChildren();
  submit.disabled = true;
  updateQuickDate(doctor, date);
  updateBookingSummary();

  if (timeField.hidden) return;

  let reservations;
  try {
    reservations = readReservations();
  } catch {
    byId("availability").textContent = "Tarayıcıdaki randevu kayıtlarına erişilemedi.";
    return;
  }

  const hours = doctor.hours.filter((hour) => available(doctor, date, hour, reservations));
  for (const hour of hours) {
    const label = document.createElement("label");
    label.className = "time-option";
    const input = document.createElement("input");
    Object.assign(input, { type: "radio", name: "time", value: hour, required: true, checked: hour === previous });
    const text = document.createElement("span");
    text.textContent = hour;
    label.append(input, text);
    times.append(label);
  }
  byId("availability").textContent = hours.length ? hours.length + " müsait saat" : "Bu tarihte müsait saat yok. Başka bir tarih seçebilirsin.";
  submit.disabled = !times.querySelector(":checked");
}

function selectDepartment() {
  const doctors = selectedDepartment()?.doctors || [];
  resetOptions(doctorSelect, doctors.length ? "Doktor seç" : "Önce branş seç",
    doctors.map((doctor) => ({ value: doctor.id, label: doctor.name })));
  selectDoctor();
}

function selectDoctor() {
  const doctor = selectedDoctor();
  resetOptions(dateSelect, doctor ? "Tarih seç" : "Önce doktor seç", doctor ? schedule(doctor) : []);
  selectDate();
}

function selectDate() {
  confirmedAppointment = null;
  times.replaceChildren();
  showFeedback("");
  renderTimes();
}

function formatAppointment(entry) {
  return dateLabel.format(appointmentTime(entry.date, entry.hour)) + " · " + entry.hour;
}

function renderReservations(message = "") {
  reservationList.replaceChildren();
  let entries;
  try {
    entries = readReservations();
  } catch {
    reservationStatus.textContent = "Tarayıcıdaki randevu kayıtlarına erişilemedi.";
    return;
  }

  const upcoming = entries.filter((entry) => appointmentTime(entry.date, entry.hour) > new Date());
  upcoming.sort((first, second) => appointmentTime(first.date, first.hour) - appointmentTime(second.date, second.hour));
  reservationStatus.textContent = message || (upcoming.length ? "" : "Yaklaşan randevun bulunmuyor.");

  for (const entry of upcoming) {
    const item = document.createElement("li");
    item.className = "reservation";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = entry.doctorName + " · " + entry.departmentName;
    const date = document.createElement("p");
    date.textContent = formatAppointment(entry);
    const cancel = document.createElement("button");
    cancel.className = "cancel";
    cancel.type = "button";
    cancel.textContent = "İptal et";
    cancel.setAttribute("aria-label", entry.doctorName + ", " + formatAppointment(entry) + " randevusunu iptal et");
    cancel.addEventListener("click", async () => {
      if (!window.confirm("Bu randevu iptal edilsin mi?")) return;
      try {
        await updateReservations(() => {
          writeReservations(readReservations().filter((reservation) =>
            reservation.doctorId !== entry.doctorId || reservation.date !== entry.date || reservation.hour !== entry.hour));
        });
        if (confirmedAppointment?.doctorId === entry.doctorId
          && confirmedAppointment.date === entry.date && confirmedAppointment.hour === entry.hour) {
          confirmedAppointment = null;
          showFeedback("");
        }
        renderReservations("Randevu iptal edildi.");
        renderTimes();
        reservationStatus.tabIndex = -1;
        reservationStatus.focus();
      } catch {
        reservationStatus.textContent = "Randevu iptal edilemedi. Tekrar dene.";
      }
    });
    details.append(title, date);
    item.append(details, cancel);
    reservationList.append(item);
  }
}

for (const department of departments) {
  departmentSelect.add(new Option(department.name, department.id));
  const card = document.createElement("button");
  card.type = "button";
  card.className = "department-card";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  card.append(department.name, arrow);
  card.dataset.department = department.id;
  byId("department-grid").append(card);
}

for (const button of document.querySelectorAll("button[data-department]")) {
  button.addEventListener("click", () => {
    departmentSelect.value = button.dataset.department;
    selectDepartment();
    doctorSelect.focus({ preventScroll: true });
    byId("randevu").scrollIntoView();
  });
}

departmentSelect.addEventListener("change", selectDepartment);
doctorSelect.addEventListener("change", selectDoctor);
dateSelect.addEventListener("change", selectDate);
times.addEventListener("change", () => {
  submit.disabled = !times.querySelector(":checked");
  confirmedAppointment = null;
  showFeedback("");
  updateBookingSummary();
});

quickDate.addEventListener("click", () => {
  if (!quickDate.dataset.date) return;
  dateSelect.value = quickDate.dataset.date;
  selectDate();
  times.querySelector("input")?.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const department = selectedDepartment();
  const doctor = selectedDoctor();
  const date = dateSelect.value;
  const hour = times.querySelector(":checked")?.value;
  if (!department || !doctor || !date || !hour || submit.disabled) return;

  submit.disabled = true;
  const entry = { doctorId: doctor.id, doctorName: doctor.name, departmentName: department.name, date, hour };
  try {
    const saved = await updateReservations(() => {
      const now = new Date();
      const reservations = readReservations().filter((reservation) =>
        appointmentTime(reservation.date, reservation.hour) > now);
      if (!available(doctor, date, hour, reservations)) return false;
      writeReservations([...reservations, entry]);
      return true;
    });
    if (saved) confirmedAppointment = entry;
    renderTimes();
    renderReservations();
    showFeedback(saved
      ? "Randevun oluşturuldu. " + entry.doctorName + " · " + formatAppointment(entry)
      : "Bu saat artık müsait değil. Lütfen başka bir saat seç.", !saved);
  } catch {
    renderTimes();
    showFeedback("Randevu kaydedilemedi. Tarayıcı ayarlarını kontrol edip tekrar dene.", true);
  }
  feedback.focus();
});

window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) {
    renderTimes();
    renderReservations();
  }
});
const bookingStep = byId("booking-step");
const summaryDetail = byId("summary-detail");
const shortDateLabel = new Intl.DateTimeFormat("tr-TR", { weekday: "short", day: "numeric", month: "short" });

function firstAvailableDate(doctor) {
  const now = new Date();
  try {
    const reservations = readReservations();
    return schedule(doctor).find(({ value }) => doctor.hours.some((hour) =>
      appointmentTime(value, hour) > now && !reservations.some((entry) =>
        entry.doctorId === doctor.id && entry.date === value && entry.hour === hour)));
  } catch {
    return undefined;
  }
}

function updateQuickDate(doctor, date) {
  if (!doctor || date) {
    quickDate.hidden = true;
    return;
  }
  const nearest = firstAvailableDate(doctor);
  quickDate.hidden = !nearest;
  if (!nearest) return;
  quickDate.dataset.date = nearest.value;
  quickDate.textContent = "İlk müsait gün · " + shortDateLabel.format(appointmentTime(nearest.value, "12:00")) + " ↗";
}

function updateBookingSummary() {
  const department = selectedDepartment();
  const doctor = selectedDoctor();
  const date = dateSelect.value;
  const hour = times.querySelector(":checked")?.value;

  let instruction = "Önce bir branş seç.";
  if (department) instruction = "Doktorunu seç.";
  if (doctor) instruction = "Gününü seç.";
  if (date) instruction = "Müsait saatlerden birini seç.";
  if (hour) instruction = "Randevunu onayla.";
  if (confirmedAppointment) instruction = "Randevun hazır.";
  bookingStep.textContent = instruction;

  if (confirmedAppointment) {
    summaryDetail.textContent = confirmedAppointment.departmentName + " · "
      + confirmedAppointment.doctorName + " · " + formatAppointment(confirmedAppointment);
    return;
  }
  const selection = [
    department?.name,
    doctor?.name,
    date ? shortDateLabel.format(appointmentTime(date, "12:00")) : null,
    hour
  ].filter(Boolean);
  summaryDetail.textContent = selection.join(" · ") || "Branş, doktor ve saat seçimin burada görünecek.";
}

const requestedDepartment = new URLSearchParams(window.location.search).get("brans");
if (departments.some(({ id }) => id === requestedDepartment)) {
  departmentSelect.value = requestedDepartment;
}
selectDepartment();
renderReservations();

const clinicVideo = byId("clinic-video");
const story = byId("video-story");
const storyScreen = story.querySelector(".story-screen");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let scrollFrame = 0;
let pendingTime = 0;

function seekToScroll() {
  if (!story.classList.contains("scrubbing") || clinicVideo.seeking) return;
  if (Math.abs(clinicVideo.currentTime - pendingTime) >= 1 / 48) {
    clinicVideo.currentTime = pendingTime;
  }
}

function syncStory() {
  scrollFrame = 0;
  if (!story.classList.contains("scrubbing")) return;

  const travel = Math.max(1, story.offsetHeight - storyScreen.offsetHeight);
  const progress = Math.min(1, Math.max(0, -story.getBoundingClientRect().top / travel));
  story.classList.toggle("story-started", progress > 0.02);
  const start = Math.min(0.72, clinicVideo.duration / 10);
  const end = Math.max(start, clinicVideo.duration - 1 / 24);
  pendingTime = start + progress * (end - start);
  seekToScroll();
}

function queueStorySync() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(syncStory);
}

function setStoryMode() {
  const scrubbing = !motionPreference.matches && Number.isFinite(clinicVideo.duration) && !clinicVideo.error
    && !clinicVideo.querySelector("source").dataset.failed;
  const modeChanged = story.classList.contains("scrubbing") !== scrubbing;
  story.classList.toggle("scrubbing", scrubbing);
  if (modeChanged && ["#randevu", "#randevularim"].includes(window.location.hash)) {
    byId(window.location.hash.slice(1)).scrollIntoView({ behavior: "instant" });
  }
  clinicVideo.controls = !scrubbing;
  if (scrubbing) {
    clinicVideo.pause();
    queueStorySync();
  }
}

clinicVideo.addEventListener("loadedmetadata", setStoryMode);
clinicVideo.addEventListener("error", setStoryMode);
clinicVideo.querySelector("source").addEventListener("error", (event) => {
  event.currentTarget.dataset.failed = "true";
  setStoryMode();
});
clinicVideo.addEventListener("seeked", seekToScroll);
motionPreference.addEventListener("change", setStoryMode);
window.addEventListener("scroll", queueStorySync, { passive: true });
window.addEventListener("resize", queueStorySync);
window.addEventListener("pageshow", queueStorySync);
setStoryMode();
