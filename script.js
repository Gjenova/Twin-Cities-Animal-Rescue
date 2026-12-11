// =========================================================
// Twin Cities Animal Rescue - Touchstone 4 JavaScript
// Features:
// 1. Dynamic Program Filter & Selector (services.html)
// 2. Cross-Page localStorage Persistence & Form Draft Restore
// 3. Custom Client-Side Form Validation (contact.html)
// =========================================================

// Data Structure 1 (Array of Objects): Rescue Programs & Opportunities
const rescuePrograms = [
  {
    id: "adopt-companion",
    category: "adoption",
    interestValue: "adoption",
    title: "Companion Pet Adoption",
    schedule: "Wed–Sun during open center hours",
    commitment: "Lifetime home commitment",
    summary: "Adopt a fully vaccinated, microchipped, and spayed/neutered dog, cat, or small pet after a guided meet-and-greet."
  },
  {
    id: "foster-weekend",
    category: "foster",
    interestValue: "foster",
    title: "Short-Term & Weekend Foster",
    schedule: "2–7 days (flexible weekend scheduling)",
    commitment: "All food, crates, and supplies provided",
    summary: "Give a shelter dog or cat a calm break from kennel life while our team learns how they behave in a home setting."
  },
  {
    id: "foster-medical",
    category: "foster",
    interestValue: "foster",
    title: "Medical & Small Pet Foster",
    schedule: "2–4 weeks at home",
    commitment: "100% of veterinary care covered by rescue",
    summary: "Provide quiet recovery space for pets healing from minor procedures or caring for neonatal kittens and guinea pigs."
  },
  {
    id: "volunteer-care",
    category: "volunteer",
    interestValue: "volunteer",
    title: "Animal Care & Enrichment Assistant",
    schedule: "Morning or evening 2-hour shifts",
    commitment: "At least 2 shifts per month",
    summary: "Assist staff with morning feeding, dog walking, cat socialization, and habitat cleaning at our St. Paul center."
  },
  {
    id: "volunteer-events",
    category: "volunteer",
    interestValue: "volunteer",
    title: "Adoption Event Ambassador",
    schedule: "Saturdays & Sundays (10:00 AM – 4:00 PM)",
    commitment: "Flexible monthly event sign-ups",
    summary: "Welcome visitors at weekend showcase events, share pet biographies, and guide families through the inquiry process."
  }
];

// Data Structure 2 (Object): Storage Keys & Validation Configuration
const storageKeys = {
  selectedProgram: "tcar_selected_program",
  formDraft: "tcar_contact_draft"
};

// Initialize features based on which page is currently open
document.addEventListener("DOMContentLoaded", () => {
  initProgramFinder();
  initContactForm();
});

// =========================================================
// Feature 1: Interactive Program Filter & Selector (services.html)
// =========================================================
function initProgramFinder() {
  const programGrid = document.getElementById("program-grid");
  if (!programGrid) return; // Only runs on services.html

  const filterButtons = document.querySelectorAll(".filter-btn");
  renderPrograms("all");
  updateSavedProgramBanner();

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      const chosenCategory = button.getAttribute("data-category");
      renderPrograms(chosenCategory);
    });
  });
}

function renderPrograms(category) {
  const programGrid = document.getElementById("program-grid");
  const savedData = getSavedProgram();

  const filtered = category === "all"
    ? rescuePrograms
    : rescuePrograms.filter((program) => program.category === category);

  programGrid.innerHTML = "";

  filtered.forEach((program) => {
    const isSelected = savedData && savedData.id === program.id;

    const card = document.createElement("article");
    card.className = isSelected ? "program-card selected-card" : "program-card";

    card.innerHTML = `
      <span class="program-badge">${program.category.toUpperCase()}</span>
      <h3>${program.title}</h3>
      <p>${program.summary}</p>
      <p class="program-meta"><strong>Schedule:</strong> ${program.schedule}<br><strong>Details:</strong> ${program.commitment}</p>
      <button type="button" class="select-program-btn" data-id="${program.id}">
        ${isSelected ? "Selected for Inquiry ✓" : "Select This Program"}
      </button>
    `;

    programGrid.appendChild(card);
  });

  // Attach click handlers to the newly rendered select buttons
  const selectButtons = programGrid.querySelectorAll(".select-program-btn");
  selectButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const programId = btn.getAttribute("data-id");
      saveSelectedProgram(programId);
      const activeBtn = document.querySelector(".filter-btn.active");
      const currentCategory = activeBtn ? activeBtn.getAttribute("data-category") : "all";
      renderPrograms(currentCategory);
    });
  });
}

function saveSelectedProgram(programId) {
  const chosen = rescuePrograms.find((item) => item.id === programId);
  if (!chosen) return;

  localStorage.setItem(storageKeys.selectedProgram, JSON.stringify(chosen));
  updateSavedProgramBanner();
}

function getSavedProgram() {
  const raw = localStorage.getItem(storageKeys.selectedProgram);
  return raw ? JSON.parse(raw) : null;
}

function updateSavedProgramBanner() {
  const banner = document.getElementById("saved-program-banner");
  if (!banner) return;

  const saved = getSavedProgram();
  if (saved) {
    banner.innerHTML = `
      <strong>Saved Choice:</strong> ${saved.title} (${saved.schedule}). 
      <a href="contact.html">Continue to the Interest Form</a> to submit your inquiry—your program choice will be pre-selected!
    `;
    banner.style.display = "block";
  } else {
    banner.style.display = "none";
  }
}

// =========================================================
// Feature 2 & 3: Form Validation & Storage Restore (contact.html)
// =========================================================
function initContactForm() {
  const form = document.getElementById("inquiry-form");
  if (!form) return; // Only runs on contact.html

  restoreFormState();

  // Save draft inputs automatically as the user types or changes dropdowns
  const trackedFields = ["full-name", "email-address", "interest-type", "availability", "pet-experience", "short-message"];
  trackedFields.forEach((fieldId) => {
    const el = document.getElementById(fieldId);
    if (el) {
      el.addEventListener("input", saveFormDraft);
      el.addEventListener("change", saveFormDraft);
    }
  });

  // Clear saved preferences button
  const clearBtn = document.getElementById("clear-saved-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem(storageKeys.selectedProgram);
      localStorage.removeItem(storageKeys.formDraft);
      form.reset();
      clearAllErrors();
      const notice = document.getElementById("restored-notice");
      if (notice) notice.style.display = "none";
      const statusBox = document.getElementById("form-status-message");
      if (statusBox) statusBox.style.display = "none";
    });
  }

  // Validate form on submit
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = validateInquiryForm();

    const statusBox = document.getElementById("form-status-message");
    if (!isValid) {
      statusBox.className = "status-banner status-error";
      statusBox.textContent = "Please fix the highlighted fields below before submitting your inquiry.";
      statusBox.style.display = "block";
      return;
    }

    const nameVal = document.getElementById("full-name").value.trim();
    const interestSelect = document.getElementById("interest-type");
    const interestLabel = interestSelect.options[interestSelect.selectedIndex].text;

    statusBox.className = "status-banner status-success";
    statusBox.textContent = `Thank you, ${nameVal}! Your inquiry for "${interestLabel}" has been validated and recorded. A rescue coordinator will follow up within two business days.`;
    statusBox.style.display = "block";
  });
}

function saveFormDraft() {
  const draft = {
    fullName: document.getElementById("full-name").value,
    email: document.getElementById("email-address").value,
    interest: document.getElementById("interest-type").value,
    availability: document.getElementById("availability").value,
    experience: document.getElementById("pet-experience").value,
    message: document.getElementById("short-message").value
  };
  localStorage.setItem(storageKeys.formDraft, JSON.stringify(draft));
}

function restoreFormState() {
  const savedProgram = getSavedProgram();
  const rawDraft = localStorage.getItem(storageKeys.formDraft);
  const draft = rawDraft ? JSON.parse(rawDraft) : null;
  const notice = document.getElementById("restored-notice");

  let restoredAnything = false;

  if (draft) {
    if (draft.fullName) document.getElementById("full-name").value = draft.fullName;
    if (draft.email) document.getElementById("email-address").value = draft.email;
    if (draft.interest) document.getElementById("interest-type").value = draft.interest;
    if (draft.availability) document.getElementById("availability").value = draft.availability;
    if (draft.experience) document.getElementById("pet-experience").value = draft.experience;
    if (draft.message) document.getElementById("short-message").value = draft.message;
    if (draft.fullName || draft.email || draft.availability || draft.message) {
      restoredAnything = true;
    }
  }

  // If the user selected a specific program on services.html, apply it to the form
  if (savedProgram) {
    document.getElementById("interest-type").value = savedProgram.interestValue;
    const msgBox = document.getElementById("short-message");
    if (!msgBox.value.trim()) {
      msgBox.value = `I am interested in the ${savedProgram.title} opportunity (${savedProgram.schedule}).`;
    }
    restoredAnything = true;
  }

  if (restoredAnything && notice) {
    const label = savedProgram
      ? `Restored your saved program (${savedProgram.title}) and form progress from your browser.`
      : "Restored your previously entered form progress from browser storage.";
    notice.textContent = label;
    notice.style.display = "block";
  }
}

function validateInquiryForm() {
  clearAllErrors();
  let valid = true;

  // Check 1: Full Name (required, at least 2 characters)
  const fullName = document.getElementById("full-name").value.trim();
  if (fullName.length < 2) {
    showFieldError("full-name", "error-full-name", "Please enter your full name (at least 2 characters).");
    valid = false;
  }

  // Check 2: Email Address (required, valid format)
  const email = document.getElementById("email-address").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showFieldError("email-address", "error-email", "Please enter a valid email address (for example, name@example.com).");
    valid = false;
  }

  // Check 3: Area of Interest (required dropdown selection)
  const interest = document.getElementById("interest-type").value;
  if (!interest) {
    showFieldError("interest-type", "error-interest", "Please select an area of interest from the dropdown.");
    valid = false;
  }

  // Check 4: Availability (required)
  const availability = document.getElementById("availability").value.trim();
  if (availability.length < 3) {
    showFieldError("availability", "error-availability", "Please share your general availability (e.g., weekends or evenings).");
    valid = false;
  }

  // Check 5: Experience with Pets (required dropdown)
  const experience = document.getElementById("pet-experience").value;
  if (!experience) {
    showFieldError("pet-experience", "error-experience", "Please select your experience level with pets.");
    valid = false;
  }

  // Check 6: Short Message (required, minimum 10 characters)
  const message = document.getElementById("short-message").value.trim();
  if (message.length < 10) {
    showFieldError("short-message", "error-message", "Please enter a message of at least 10 characters telling us how you'd like to help.");
    valid = false;
  }

  return valid;
}

function showFieldError(inputId, errorId, message) {
  const inputEl = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (inputEl) inputEl.classList.add("input-invalid");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = "block";
  }
}

function clearAllErrors() {
  document.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
    el.style.display = "none";
  });
  document.querySelectorAll(".input-invalid").forEach((el) => {
    el.classList.remove("input-invalid");
  });
}