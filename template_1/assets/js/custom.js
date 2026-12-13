"use strict";

const contactForm = document.querySelector("#contactForm");

if (contactForm) {
  const fields = [...contactForm.querySelectorAll("input")];
  const sendButton = document.querySelector("#sendBtn");
  const result = document.querySelector("#formResult");
  const averageResult = document.querySelector("#averageResult");
  const touched = new Set();

  function phoneDigits(value) {
    return value.replace(/^\s*\+?370/, "").replace(/\D/g, "");
  }

  function formatPhone(field) {
    const digits = phoneDigits(field.value);
    if (!digits || digits.length > 8 || /[^\d+\s()-]/.test(field.value)) return;

    const groups = [digits.slice(0, 3), digits.slice(3)].filter(Boolean);
    const formatted = "+370 " + groups.join(" ");
    if (field.value === formatted) return;

    const digitsAfterCursor = field.value.slice(field.selectionStart).replace(/\D/g, "").length;
    field.value = formatted;
    let cursor = formatted.length;
    for (let remaining = digitsAfterCursor; remaining > 0 && cursor > 5;) {
      cursor -= 1;
      if (/\d/.test(formatted[cursor])) remaining -= 1;
    }
    field.setSelectionRange(cursor, cursor);
  }

  function fieldError(field) {
    if (field.validity.badInput) return "Įveskite sveikąjį skaičių nuo 1 iki 10.";
    if (!field.value.trim()) return "Laukas negali būti tuščias.";
    if ((field.id === "vardas" || field.id === "pavarde") && /\p{Decimal_Number}/u.test(field.value)) {
      return "Šiame lauke negali būti skaitmenų.";
    }
    if (field.id === "telefonas" && !/^\+370 6\d{2} \d{5}$/.test(field.value)) {
      return "Įveskite numerį formatu +370 6xx xxxxx.";
    }
    if (field.validity.typeMismatch) return "Įveskite tinkamą el. pašto adresą.";
    if (!field.validity.valid) return "Įveskite sveikąjį skaičių nuo 1 iki 10.";
    return "";
  }

  function validateForm() {
    const errors = fields.map((field) => {
      const error = fieldError(field);
      const visibleError = touched.has(field) ? error : "";
      field.setAttribute("aria-invalid", String(Boolean(visibleError)));
      document.getElementById(field.id + "-error").textContent = visibleError;
      return error;
    });
    sendButton.disabled = errors.some(Boolean);
    return !sendButton.disabled;
  }

  contactForm.addEventListener("input", (event) => {
    touched.add(event.target);
    if (event.target.id === "telefonas") formatPhone(event.target);
    validateForm();
  });

  contactForm.addEventListener("focusout", (event) => {
    if (!fields.includes(event.target)) return;
    touched.add(event.target);
    if (event.target.id === "telefonas") formatPhone(event.target);
    validateForm();
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach((field) => touched.add(field));
    if (!validateForm()) return;

    const data = Object.fromEntries(new FormData(contactForm));
    for (const id of ["k1", "k2", "k3"]) data[id] = Number(data[id]);
    const average = (data.k1 + data.k2 + data.k3) / 3;
    console.log(data);

    result.textContent = fields.map((field) =>
      field.labels[0].textContent + " " + data[field.name]
    ).join("\n");
    averageResult.textContent = "Vertinimų vidurkis – " + average.toLocaleString("lt-LT", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  });

  contactForm.addEventListener("reset", () => {
    touched.clear();
    result.textContent = "";
    averageResult.textContent = "";
    queueMicrotask(validateForm);
  });

  validateForm();
}

const skillsSection = document.querySelector("#kompetencijos");

if (skillsSection) {
  const statuses = { planned: "Planuojama", learning: "Mokomasi", done: "Atlikta" };
  const skills = [
    { id: "pcb", name: "PCB projektavimas su „KiCad“", xp: 70, status: "planned" },
    { id: "mcu", name: "Mikrovaldiklių programavimas C kalba", xp: 65, status: "planned" },
    { id: "matlab", name: "Signalų analizė MATLAB aplinkoje", xp: 55, status: "learning" },
    { id: "scope", name: "Matavimai osciloskopu", xp: 50, status: "learning" },
    { id: "schematics", name: "Elektroninių schemų skaitymas", xp: 50, status: "done" },
    { id: "meter", name: "Matavimai multimetru", xp: 40, status: "done" },
    { id: "solder", name: "Litavimas", xp: 35, status: "done" },
    { id: "ltspice", name: "Grandinių modeliavimas su LTspice", xp: 40, status: "done" },
  ];
  const levels = [
    { xp: 0, rank: "Pradedantysis" },
    { xp: 50, rank: "Praktikantas" },
    { xp: 150, rank: "Specialistas" },
    { xp: 300, rank: "Profesionalas" },
  ];
  const storageKey = "titasVAL.skills";
  const lists = Object.fromEntries(Object.keys(statuses).map((status) =>
    [status, document.getElementById(status + "Skills")]
  ));

  function loadSkills() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      for (const skill of skills) {
        const status = saved?.[skill.id];
        if (Object.hasOwn(statuses, status)) skill.status = status;
      }
    } catch (error) {
      console.warn("Nepavyko atkurti įgūdžių būsenų.", error);
    }
  }

  function saveSkills() {
    try {
      const saved = Object.fromEntries(skills.map(({ id, status }) => [id, status]));
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch (error) {
      console.warn("Nepavyko išsaugoti įgūdžių būsenų.", error);
    }
  }

  function updateProgress() {
    const done = skills.filter((skill) => skill.status === "done");
    const xp = done.reduce((total, skill) => total + skill.xp, 0);
    const index = levels.filter((level) => xp >= level.xp).length - 1;
    const current = levels[index];
    const next = levels[index + 1];

    document.getElementById("totalXP").textContent = xp + " XP";
    document.getElementById("level").textContent = index + 1;
    document.getElementById("rank").textContent = current.rank;
    document.getElementById("totalSkills").textContent = skills.length;
    document.getElementById("completedSkills").textContent = done.length;
    document.getElementById("completedPercent").textContent =
      Math.round(done.length / skills.length * 100) + " %";

    const progress = document.getElementById("ld10-xp");
    progress.max = next ? next.xp - current.xp : 1;
    progress.value = next ? xp - current.xp : 1;
    const percent = Math.floor(progress.value / progress.max * 100);
    document.querySelector('label[for="ld10-xp"]').textContent = next
      ? "Pažanga iki " + (index + 2) + " lygio (" + percent + " %)"
      : "Maksimalus lygis (100 %)";
    document.getElementById("xpRemaining").textContent = next
      ? "Iki „" + next.rank + "“ rango liko " + (next.xp - xp) + " XP."
      : "Pasiektas aukščiausias rangas.";
  }

  function renderSkills() {
    for (const skill of skills) {
      const card = document.createElement("li");
      card.className = "ld10-card";
      const title = document.createElement("h4");
      title.textContent = skill.name;
      const meta = document.createElement("div");
      meta.className = "ld10-card-meta";
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Būsena: " + skill.name);
      for (const [status, label] of Object.entries(statuses)) {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = label;
        select.append(option);
      }
      select.value = skill.status;
      select.addEventListener("change", () => {
        skill.status = select.value;
        lists[skill.status].append(card);
        select.focus();
        updateProgress();
        saveSkills();
      });
      const points = document.createElement("strong");
      points.textContent = skill.xp + " XP";
      meta.append(select, points);
      card.append(title, meta);
      lists[skill.status].append(card);
    }
  }

  loadSkills();
  renderSkills();
  updateProgress();
}
