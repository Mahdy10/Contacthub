// ! Variables --------------------------------------------------
var STORAGE_KEY = "contacthub_contacts";

var NAME_REGEX = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
var PHONE_REGEX = /^(010|011|012|015)[0-9]{8}$/;
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

var avatarColors = [
  "linear-gradient(135deg, #8b5cf6, #9333ea)",
  "linear-gradient(135deg, #3b82f6, #2563eb)",
  "linear-gradient(135deg, #10b981, #059669)",
  "linear-gradient(135deg, #f59e0b, #ea580c)",
  "linear-gradient(135deg, #ec4899, #db2777)",
  "linear-gradient(135deg, #06b6d4, #0891b2)",
  "linear-gradient(135deg, #6366f1, #4f46e5)",
];

var fullNameInput = document.getElementById("contactName");
var phoneInput = document.getElementById("contactPhone");
var emailInput = document.getElementById("contactEmail");
var addressInput = document.getElementById("contactAddress");
var groupInput = document.getElementById("contactGroup");
var noteInput = document.getElementById("contactNotes");
var isFav = document.getElementById("contactFavorite");
var isEmergency = document.getElementById("contactEmergency");

var addContactBtn = document.getElementById("addContactBtn");
var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var contactForm = document.getElementById("contactForm");
var contactModalLabel = document.getElementById("contactModalLabel");

var searchInput = document.getElementById("searchInput");
var contactsGrid = document.getElementById("contactsGrid");
var emptyState = document.getElementById("emptyState");
var contactsSubtitle = document.getElementById("contactsSubtitle");

var totalCountEl = document.getElementById("totalCount");
var favoritesCountEl = document.getElementById("favoritesCount");
var emergencyCountEl = document.getElementById("emergencyCount");

var favoritesListEl = document.getElementById("favoritesList");
var emergencyListEl = document.getElementById("emergencyList");

var contactsData = loadContacts();
var editingContactId = null;


// ! Events -----------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
  displayContacts();
});

addContactBtn.addEventListener("click", function () {
  showContactModal();
});

saveContactBtn.addEventListener("click", function () {
  addNewContact();
});

updateContactBtn.addEventListener("click", function () {
  updateContact();
});

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
});

searchInput.addEventListener("input", function () {
  displayContacts();
});

fullNameInput.addEventListener("input", function () {
  validateName();
});

phoneInput.addEventListener("input", function () {
  validatePhone();
});

emailInput.addEventListener("input", function () {
  validateEmail();
});


// ! Functions --------------------------------------------------
function addNewContact() {
  if (validateForm() === false) {
    return;
  }

  var contact = {
    id: String(Date.now()),
    fullName: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: noteInput.value.trim(),
    avatarBg: getRandomAvatarBg(),
    isFav: isFav.checked,
    isEmergency: isEmergency.checked,
  };

  contactsData.unshift(contact);
  saveContacts();
  displayContacts();
  closeModal();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
}

function updateContact() {
  if (validateForm() === false) {
    return;
  }

  for (var i = 0; i < contactsData.length; i++) {
    if (contactsData[i].id === editingContactId) {
      contactsData[i].fullName = fullNameInput.value.trim();
      contactsData[i].phone = phoneInput.value.trim();
      contactsData[i].email = emailInput.value.trim();
      contactsData[i].address = addressInput.value.trim();
      contactsData[i].group = groupInput.value;
      contactsData[i].notes = noteInput.value.trim();
      contactsData[i].isFav = isFav.checked;
      contactsData[i].isEmergency = isEmergency.checked;
      break;
    }
  }

  saveContacts();
  displayContacts();
  closeModal();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
}

function clearModalData() {
  fullNameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  noteInput.value = "";
  isFav.checked = false;
  isEmergency.checked = false;
  editingContactId = null;

  fullNameInput.classList.remove("is-invalid", "is-valid");
  phoneInput.classList.remove("is-invalid", "is-valid");
  emailInput.classList.remove("is-invalid", "is-valid");

  updateContactBtn.classList.replace("d-flex", "d-none");
  saveContactBtn.classList.replace("d-none", "d-flex");
  contactModalLabel.innerHTML = "Add New Contact";
}

function showContactModal() {
  var myModalEl = document.getElementById("contactModal");
  var modal = bootstrap.Modal.getOrCreateInstance(myModalEl);
  clearModalData();
  modal.show();
}

function closeModal() {
  var myModalEl = document.getElementById("contactModal");
  var modal = bootstrap.Modal.getInstance(myModalEl);
  if (modal) {
    modal.hide();
  }
}

function displayContacts() {
  var allContacts = "";
  var favContacts = "";
  var emergContacts = "";
  var favCount = 0;
  var emergCount = 0;
  var query = searchInput.value.trim().toLowerCase();
  var filteredCount = 0;

  for (var i = 0; i < contactsData.length; i++) {
    var contact = contactsData[i];

    if (contact.isFav) {
      favCount++;
      favContacts += createSidebarItemHTML(contact, "fav");
    }

    if (contact.isEmergency) {
      emergCount++;
      emergContacts += createSidebarItemHTML(contact, "emg");
    }

    if (query === "") {
      allContacts += createContactCardHTML(contact);
      filteredCount++;
    } else {
      var nameMatch = contact.fullName.toLowerCase().indexOf(query) !== -1;
      var phoneMatch = contact.phone.toLowerCase().indexOf(query) !== -1;
      var emailMatch = contact.email && contact.email.toLowerCase().indexOf(query) !== -1;

      if (nameMatch || phoneMatch || emailMatch) {
        allContacts += createContactCardHTML(contact);
        filteredCount++;
      }
    }
  }

  totalCountEl.textContent = contactsData.length;
  favoritesCountEl.textContent = favCount;
  emergencyCountEl.textContent = emergCount;

  if (contactsData.length === 1) {
    contactsSubtitle.textContent = "Manage and organize your 1 contact";
  } else {
    contactsSubtitle.textContent = "Manage and organize your " + contactsData.length + " contacts";
  }

  if (filteredCount === 0) {
    contactsGrid.innerHTML = "";
    emptyState.classList.remove("d-none");
  } else {
    emptyState.classList.add("d-none");
    contactsGrid.innerHTML = allContacts;
  }

  if (favContacts === "") {
    favoritesListEl.innerHTML = '<p class="sidebar-empty text-center mb-0 py-4">No favorites yet</p>';
  } else {
    favoritesListEl.innerHTML = '<div class="d-flex flex-column gap-2">' + favContacts + "</div>";
  }

  if (emergContacts === "") {
    emergencyListEl.innerHTML = '<p class="sidebar-empty text-center mb-0 py-4">No emergency contacts</p>';
  } else {
    emergencyListEl.innerHTML = '<div class="d-flex flex-column gap-2">' + emergContacts + "</div>";
  }
}

function validateForm() {
  var isNameValid = validateName();
  var isPhoneValid = validatePhone();
  var isEmailValid = validateEmail();

  if (isNameValid === false || isPhoneValid === false || isEmailValid === false) {
    Swal.fire({
      icon: "warning",
      title: "Check Your Inputs",
      text: "Please fix the highlighted fields before saving.",
      confirmButtonColor: "#7c3aed",
    });
    return false;
  }

  return true;
}

function validateName() {
  var value = fullNameInput.value.trim();
  var isValid = NAME_REGEX.test(value);
  setValidationState(fullNameInput, isValid);
  return isValid;
}

function validatePhone() {
  var value = phoneInput.value.trim();
  var isValid = PHONE_REGEX.test(value);
  setValidationState(phoneInput, isValid);
  return isValid;
}

function validateEmail() {
  var value = emailInput.value.trim();
  if (value === "") {
    emailInput.classList.remove("is-invalid", "is-valid");
    return true;
  }
  var isValid = EMAIL_REGEX.test(value);
  setValidationState(emailInput, isValid);
  return isValid;
}

function setValidationState(inputEl, isValid) {
  if (isValid) {
    inputEl.classList.remove("is-invalid");
    inputEl.classList.add("is-valid");
  } else {
    inputEl.classList.remove("is-valid");
    inputEl.classList.add("is-invalid");
  }
}

function loadContacts() {
  var savedContacts = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  for (var i = 0; i < savedContacts.length; i++) {
    savedContacts[i].fullName = savedContacts[i].fullName || savedContacts[i].name || "";
    savedContacts[i].avatarBg = savedContacts[i].avatarBg || avatarColors[0];
  }
  return savedContacts;
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contactsData));
}

function getRandomAvatarBg() {
  var randomIndex = Math.floor(Math.random() * avatarColors.length);
  return avatarColors[randomIndex];
}

function getInitials(name) {
  var parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function createContactCardHTML(contact) {
  var initials = getInitials(contact.fullName);
  var avatarBg = contact.avatarBg || avatarColors[0];

  var favBadge = "";
  if (contact.isFav) {
    favBadge = '<span class="avatar-status-badge avatar-badge-fav" title="Favorite"><i class="fa-solid fa-star"></i></span>';
  }

  var emgBadge = "";
  if (contact.isEmergency) {
    emgBadge = '<span class="avatar-status-badge avatar-badge-emg" title="Emergency"><i class="fa-solid fa-heart-pulse"></i></span>';
  }

  var emailRow = "";
  if (contact.email) {
    emailRow =
      '<div class="d-flex align-items-center gap-2 mb-2">' +
      '<span class="info-pill-icon pill-email"><i class="fa-solid fa-envelope"></i></span>' +
      '<span class="contact-meta-text">' + escapeHtml(contact.email) + "</span>" +
      "</div>";
  }

  var addressRow = "";
  if (contact.address) {
    addressRow =
      '<div class="d-flex align-items-center gap-2 mb-2">' +
      '<span class="info-pill-icon pill-address"><i class="fa-solid fa-location-dot"></i></span>' +
      '<span class="contact-meta-text">' + escapeHtml(contact.address) + "</span>" +
      "</div>";
  }

  var groupBadge = "";
  if (contact.group) {
    groupBadge = '<span class="contact-badge-group">' + escapeHtml(contact.group) + "</span>";
  }

  var emergencyPill = "";
  if (contact.isEmergency) {
    emergencyPill =
      '<span class="contact-badge-emergency d-inline-flex align-items-center gap-1">' +
      '<i class="fa-solid fa-heart-pulse"></i> Emergency' +
      "</span>";
  }

  var badgesRow = "";
  if (groupBadge !== "" || emergencyPill !== "") {
    badgesRow = '<div class="d-flex flex-wrap align-items-center gap-2 mt-2">' + groupBadge + emergencyPill + "</div>";
  }

  var emailHref = "#";
  var emailClickAttr = 'onclick="handleMissingEmail(event)"';
  if (contact.email) {
    emailHref = "mailto:" + escapeHtml(contact.email);
    emailClickAttr = "";
  }

  var favActiveClass = "";
  var favIconClass = "fa-regular";
  if (contact.isFav) {
    favActiveClass = "active";
    favIconClass = "fa-solid";
  }

  var emgActiveClass = "";
  if (contact.isEmergency) {
    emgActiveClass = "active";
  }

  return (
    '<div class="col-12 col-md-6">' +
    '<article class="card contact-card h-100 p-3 p-md-4">' +
    '<div class="d-flex align-items-center gap-3 mb-3">' +
    '<div class="contact-avatar-wrap">' +
    '<div class="contact-avatar" style="background: ' + escapeHtml(avatarBg) + '">' + escapeHtml(initials) + "</div>" +
    favBadge +
    emgBadge +
    "</div>" +
    '<div class="min-w-0">' +
    '<h3 class="contact-name text-truncate mb-1">' + escapeHtml(contact.fullName) + "</h3>" +
    '<div class="d-flex align-items-center gap-2">' +
    '<span class="info-pill-icon pill-phone"><i class="fa-solid fa-phone"></i></span>' +
    '<span class="contact-meta-text fw-medium">' + escapeHtml(contact.phone) + "</span>" +
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="flex-grow-1">' +
    emailRow +
    addressRow +
    badgesRow +
    "</div>" +
    '<div class="contact-card-footer d-flex align-items-center justify-content-between">' +
    '<div class="d-flex align-items-center gap-2">' +
    '<a href="tel:' + escapeHtml(contact.phone) + '" class="btn-card-action btn-action-call" title="Call ' + escapeHtml(contact.phone) + '" aria-label="Call ' + escapeHtml(contact.fullName) + '">' +
    '<i class="fa-solid fa-phone"></i>' +
    "</a>" +
    '<a href="' + emailHref + '" ' + emailClickAttr + ' class="btn-card-action btn-action-email" title="Send Email" aria-label="Email ' + escapeHtml(contact.fullName) + '">' +
    '<i class="fa-solid fa-envelope"></i>' +
    "</a>" +
    "</div>" +
    '<div class="d-flex align-items-center gap-2">' +
    '<button type="button" class="btn-card-action btn-action-fav ' + favActiveClass + '" onclick="toggleFavorite(\'' + escapeHtml(contact.id) + '\')" title="Toggle Favorite" aria-label="Toggle Favorite">' +
    '<i class="' + favIconClass + ' fa-star"></i>' +
    "</button>" +
    '<button type="button" class="btn-card-action btn-action-emg ' + emgActiveClass + '" onclick="toggleEmergency(\'' + escapeHtml(contact.id) + '\')" title="Toggle Emergency" aria-label="Toggle Emergency">' +
    '<i class="fa-solid fa-heart-pulse"></i>' +
    "</button>" +
    '<button type="button" class="btn-card-action btn-action-edit" onclick="openEditModal(\'' + escapeHtml(contact.id) + '\')" title="Edit Contact" aria-label="Edit ' + escapeHtml(contact.fullName) + '">' +
    '<i class="fa-solid fa-pen"></i>' +
    "</button>" +
    '<button type="button" class="btn-card-action btn-action-delete" onclick="deleteContact(\'' + escapeHtml(contact.id) + '\')" title="Delete Contact" aria-label="Delete ' + escapeHtml(contact.fullName) + '">' +
    '<i class="fa-solid fa-trash"></i>' +
    "</button>" +
    "</div>" +
    "</div>" +
    "</article>" +
    "</div>"
  );
}

function createSidebarItemHTML(contact, type) {
  var initials = getInitials(contact.fullName);
  var avatarBg = contact.avatarBg || avatarColors[0];

  var callBtnClass = "btn-sidebar-call-emg";
  if (type === "fav") {
    callBtnClass = "btn-sidebar-call-fav";
  }

  return (
    '<div class="sidebar-item d-flex align-items-center justify-content-between gap-2">' +
    '<div class="d-flex align-items-center gap-2 min-w-0">' +
    '<div class="sidebar-item-avatar" style="background: ' + escapeHtml(avatarBg) + '">' + escapeHtml(initials) + "</div>" +
    '<div class="min-w-0">' +
    '<h4 class="sidebar-item-name text-truncate mb-0">' + escapeHtml(contact.fullName) + "</h4>" +
    '<p class="sidebar-item-phone mb-0">' + escapeHtml(contact.phone) + "</p>" +
    "</div>" +
    "</div>" +
    '<a href="tel:' + escapeHtml(contact.phone) + '" class="' + callBtnClass + ' flex-shrink-0" title="Call ' + escapeHtml(contact.phone) + '">' +
    '<i class="fa-solid fa-phone"></i>' +
    "</a>" +
    "</div>"
  );
}

function findContactById(id) {
  for (var i = 0; i < contactsData.length; i++) {
    if (contactsData[i].id === id) {
      return contactsData[i];
    }
  }
  return null;
}

function toggleFavorite(id) {
  var contact = findContactById(id);
  if (contact === null) return;

  if (contact.isFav) {
    contact.isFav = false;
  } else {
    contact.isFav = true;
  }

  saveContacts();
  displayContacts();
}

function toggleEmergency(id) {
  var contact = findContactById(id);
  if (contact === null) return;

  if (contact.isEmergency) {
    contact.isEmergency = false;
  } else {
    contact.isEmergency = true;
  }

  saveContacts();
  displayContacts();
}

function openEditModal(id) {
  var contact = findContactById(id);
  if (contact === null) return;

  var myModalEl = document.getElementById("contactModal");
  var modal = bootstrap.Modal.getOrCreateInstance(myModalEl);

  editingContactId = contact.id;
  contactModalLabel.innerHTML = "Edit Contact";

  fullNameInput.value = contact.fullName;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  noteInput.value = contact.notes;
  isFav.checked = Boolean(contact.isFav);
  isEmergency.checked = Boolean(contact.isEmergency);

  validateName();
  validatePhone();
  validateEmail();

  saveContactBtn.classList.replace("d-flex", "d-none");
  updateContactBtn.classList.replace("d-none", "d-flex");

  modal.show();
}

function deleteContact(id) {
  var contact = findContactById(id);
  if (contact === null) return;

  Swal.fire({
    title: "Are you sure?",
    text: 'Do you want to delete "' + contact.fullName + '"? This action cannot be undone.',
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e11d48",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  }).then(function (result) {
    if (result.isConfirmed) {
      var updatedContacts = [];
      for (var i = 0; i < contactsData.length; i++) {
        if (contactsData[i].id !== id) {
          updatedContacts.push(contactsData[i]);
        }
      }
      contactsData = updatedContacts;
      saveContacts();
      displayContacts();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been removed.",
        timer: 1600,
        showConfirmButton: false,
      });
    }
  });
}

function handleMissingEmail(event) {
  event.preventDefault();
  Swal.fire({
    icon: "info",
    title: "No Email Address",
    text: "This contact does not have an email address saved.",
    confirmButtonColor: "#7c3aed",
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
