



const STORAGE_KEY = "betweenThePagesBooks";
const DEFAULT_COVER = "images/booklogo.png";


const sampleBooks = [
  {
    id: 1,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    totalPages: 310,
    currentPage: 120,
    status: "Reading",
    rating: 0,
    review: "",
    cover: ""
  },
  {
    id: 2,
    title: "Pride and Prejudice",
    author: "Jane Austen",
    totalPages: 279,
    currentPage: 279,
    status: "Finished",
    rating: 5,
    review: "Witty and timeless. Elizabeth Bennet is unforgettable.",
    cover: ""
  },
  {
    id: 3,
    title: "Project Hail Mary",
    author: "Andy Weir",
    totalPages: 476,
    currentPage: 0,
    status: "Want to Read",
    rating: 0,
    review: "",
    cover: ""
  }
];


const nextReadMessages = [
  'The stars have spoken: pick up "{title}" by {author}!',
  'Your bookshelf whispers... "{title}" is calling your name.',
  'Plot twist: your next read is "{title}" by {author}.',
  'Grab a cozy blanket and start "{title}" tonight.',
  'Fate has chosen "{title}". Who are you to argue?',
  'Time to turn the page on "{title}" by {author}!',
  'The reading gods suggest "{title}". Happy reading!',
  '"{title}" has been waiting patiently. Give {author} a chance today.',
  'Chapter one of "{title}" is waiting for you. Go on, open it!',
  'Your next adventure: "{title}" by {author}. Enjoy the journey!'
];


let books = loadBooks();
let currentFilter = "all";



const tabButtons = document.querySelectorAll(".tab-btn");
const sections = document.querySelectorAll(".section");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("search-input");
const bookGrid = document.getElementById("book-grid");
const emptyMessage = document.getElementById("empty-message");
const readingList = document.getElementById("reading-list");
const randomBtn = document.getElementById("random-btn");
const randomResult = document.getElementById("random-result");
const bookForm = document.getElementById("book-form");
const formMessage = document.getElementById("form-message");



/**
 * Loads books from localStorage, or returns the sample data
 * the very first time the site is opened.
 * @returns {Object[]} array of book objects
 */
function loadBooks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    // Copy the samples so the original array is never changed
    return JSON.parse(JSON.stringify(sampleBooks));
  }
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

/**
 * Counts books by status and averages the ratings.
 * @param {Object[]} list - array of books
 * @returns {{total:number, reading:number, finished:number, want:number, avgRating:string}}
 */
function calculateStats(list) {
  const stats = { total: list.length, reading: 0, finished: 0, want: 0, avgRating: "0" };

  for (const book of list) {
    if (book.status === "Reading") {
      stats.reading++;
    } else if (book.status === "Finished") {
      stats.finished++;
    } else {
      stats.want++;
    }
  }

  const rated = list.filter(book => book.rating > 0);
  if (rated.length > 0) {
    const sum = rated.reduce((total, book) => total + book.rating, 0);
    stats.avgRating = (sum / rated.length).toFixed(1);
  }

  return stats;
}

/**
 * Returns the books that match the active filter button and search text.
 * @returns {Object[]} filtered array of books
 */
function getFilteredBooks() {
  const searchText = searchInput.value.trim().toLowerCase();

  return books.filter(book => {
    const matchesStatus = currentFilter === "all" || book.status === currentFilter;
    const matchesSearch =
      book.title.toLowerCase().includes(searchText) ||
      book.author.toLowerCase().includes(searchText);
    return matchesStatus && matchesSearch;
  });
}

/**
 * Calculates reading progress as a whole-number percentage.
 * @param {Object} book
 * @returns {number} 0 to 100
 */
function getProgressPercent(book) {
  if (book.totalPages <= 0) {
    return 0;
  }
  return Math.round((book.currentPage / book.totalPages) * 100);
}

/**
 * Returns a CSS class name that matches a reading status.
 * @param {string} status
 * @returns {string}
 */
function getStatusClass(status) {
  if (status === "Reading") return "reading";
  if (status === "Finished") return "finished";
  return "want";
}

/**
 * Picks a random "Want to Read" book, or null if there are none.
 * @returns {Object|null}
 */
function pickRandomBook() {
  const wishlist = books.filter(book => book.status === "Want to Read");
  if (wishlist.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * wishlist.length);
  return wishlist[index];
}

/**
 * Builds a random fun message for a chosen book.
 * @param {Object} book
 * @returns {string}
 */
function getRandomMessage(book) {
  const index = Math.floor(Math.random() * nextReadMessages.length);
  return nextReadMessages[index]
    .replace("{title}", book.title)
    .replace("{author}", book.author);
}


/** Saves the books array to localStorage. */
function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

/** Shows one section (tab) and hides the others. */
function showSection(sectionId) {
  sections.forEach(section => {
    section.classList.toggle("active", section.id === sectionId);
  });
  tabButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.section === sectionId);
  });
}

/** Updates the numbers on the home page and the "Currently Reading" list. */
function renderHome() {
  const stats = calculateStats(books);

  document.getElementById("stat-total").textContent = stats.total;
  document.getElementById("stat-reading").textContent = stats.reading;
  document.getElementById("stat-finished").textContent = stats.finished;
  document.getElementById("stat-want").textContent = stats.want;
  document.getElementById("stat-rating").textContent = stats.avgRating;

  // Clear the list, then rebuild it
  readingList.innerHTML = "";
  const currentlyReading = books.filter(book => book.status === "Reading");

  if (currentlyReading.length === 0) {
    const item = document.createElement("li");
    item.textContent = "You're not reading anything right now. Pick a book from your library!";
    readingList.appendChild(item);
    return;
  }

  currentlyReading.forEach(book => {
    const item = document.createElement("li");
    item.textContent = `${book.title} by ${book.author} (${getProgressPercent(book)}% done)`;
    readingList.appendChild(item);
  });
}

/** Draws every book card that matches the current filter/search. */
function renderLibrary() {
  const visibleBooks = getFilteredBooks();

  bookGrid.innerHTML = "";
  emptyMessage.hidden = visibleBooks.length > 0;

  visibleBooks.forEach(book => {
    bookGrid.appendChild(createBookCard(book));
  });
}

/** Re-draws both the home page and the library. */
function renderAll() {
  renderHome();
  renderLibrary();
}

/**
 * Builds a small element with optional class and text.
 * (A helper to keep createBookCard readable.)
 */
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/**
 * Builds one book card, wires up its buttons, and returns it.
 * @param {Object} book
 * @returns {HTMLElement}
 */
function createBookCard(book) {
  const card = makeElement("article", "book-card");


  const top = makeElement("div", "card-top");

  const cover = makeElement("img", "cover");
  cover.src = book.cover || DEFAULT_COVER;
  cover.alt = `Cover of ${book.title}`;
  cover.addEventListener("error", () => {
    if (!cover.src.endsWith(DEFAULT_COVER)) {
      cover.src = DEFAULT_COVER;
    }
  });

  const info = makeElement("div", "card-info");
  info.appendChild(makeElement("h4", "", book.title));
  info.appendChild(makeElement("p", "", `by ${book.author}`));
  info.appendChild(makeElement("span", `badge ${getStatusClass(book.status)}`, book.status));

  top.appendChild(cover);
  top.appendChild(info);
  card.appendChild(top);


  const percent = getProgressPercent(book);
  card.appendChild(
    makeElement("p", "progress-label", `Page ${book.currentPage} of ${book.totalPages} (${percent}%)`)
  );

  const bar = makeElement("div", "progress-bar");
  const fill = makeElement("div", "progress-fill");
  fill.style.width = `${percent}%`;
  bar.appendChild(fill);
  card.appendChild(bar);

  const progressRow = makeElement("div", "card-row");
  const pageInput = makeElement("input");
  pageInput.type = "number";
  pageInput.min = "0";
  pageInput.max = String(book.totalPages);
  pageInput.value = book.currentPage;
  pageInput.setAttribute("aria-label", `Current page for ${book.title}`);

  const updateBtn = makeElement("button", "small-btn", "Update");
  updateBtn.addEventListener("click", () => {
    updateProgress(book.id, Number(pageInput.value));
  });

  progressRow.appendChild(pageInput);
  progressRow.appendChild(updateBtn);
  card.appendChild(progressRow);

  const statusSelect = makeElement("select");
  statusSelect.setAttribute("aria-label", `Status for ${book.title}`);
  ["Want to Read", "Reading", "Finished"].forEach(option => {
    const optionElement = makeElement("option", "", option);
    optionElement.value = option;
    optionElement.selected = option === book.status;
    statusSelect.appendChild(optionElement);
  });
  statusSelect.addEventListener("change", () => {
    changeStatus(book.id, statusSelect.value);
  });
  card.appendChild(statusSelect);

  const stars = makeElement("div", "stars");
  for (let i = 1; i <= 5; i++) {
    const star = makeElement("button", i <= book.rating ? "star filled" : "star", "\u2605");
    star.type = "button";
    star.setAttribute("aria-label", `Rate ${i} star${i > 1 ? "s" : ""}`);
    star.addEventListener("click", () => {
      // Clicking the same rating again clears it
      setRating(book.id, book.rating === i ? 0 : i);
    });
    stars.appendChild(star);
  }
  card.appendChild(stars);

  const review = makeElement("textarea");
  review.placeholder = "Write your thoughts about this book...";
  review.value = book.review;
  review.setAttribute("aria-label", `Review of ${book.title}`);
  card.appendChild(review);

  const buttonRow = makeElement("div", "card-row");
  const saveReviewBtn = makeElement("button", "small-btn", "Save Review");
  saveReviewBtn.addEventListener("click", () => {
    saveReview(book.id, review.value.trim());
    saveReviewBtn.textContent = "Saved!";
    setTimeout(() => { saveReviewBtn.textContent = "Save Review"; }, 1200);
  });

  const deleteBtn = makeElement("button", "small-btn danger", "Delete");
  deleteBtn.addEventListener("click", () => {
    if (confirm(`Remove "${book.title}" from your library?`)) {
      deleteBook(book.id);
    }
  });

  buttonRow.appendChild(saveReviewBtn);
  buttonRow.appendChild(deleteBtn);
  card.appendChild(buttonRow);

  return card;
}


/** Finds a book by id, applies a change function to it, then saves + redraws. */
function updateBook(id, changeFunction) {
  const book = books.find(item => item.id === id);
  if (!book) return;
  changeFunction(book);
  saveBooks();
  renderAll();
}

/** Sets the current page and adjusts the status automatically. */
function updateProgress(id, newPage) {
  updateBook(id, book => {
    // Keep the page number between 0 and the total pages
    const page = Number.isNaN(newPage) ? 0 : newPage;
    book.currentPage = Math.max(0, Math.min(page, book.totalPages));

    if (book.currentPage === book.totalPages) {
      book.status = "Finished";
    } else if (book.currentPage > 0) {
      book.status = "Reading";
    } else {
      book.status = "Want to Read";
    }
  });
}

/** Changes status and syncs the page count to match. */
function changeStatus(id, newStatus) {
  updateBook(id, book => {
    book.status = newStatus;
    if (newStatus === "Finished") {
      book.currentPage = book.totalPages;
    } else if (newStatus === "Want to Read") {
      book.currentPage = 0;
    }
  });
}

/** Stores a 0-5 star rating. */
function setRating(id, rating) {
  updateBook(id, book => {
    book.rating = rating;
  });
}

/** Stores the written review. */
function saveReview(id, text) {
  updateBook(id, book => {
    book.review = text;
  });
}

/** Removes a book from the array. */
function deleteBook(id) {
  books = books.filter(book => book.id !== id);
  saveBooks();
  renderAll();
}

/** Shows a success/error message under the add-book form. */
function showFormMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
}

/* ==========================================================
   EVENT LISTENERS
   ========================================================== */

// Tabs
tabButtons.forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.section));
});

// Filter buttons
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(btn => btn.classList.toggle("active", btn === button));
    renderLibrary();
  });
});

// Live search as the user types
searchInput.addEventListener("input", renderLibrary);

// Random "read next" picker
randomBtn.addEventListener("click", () => {
  const book = pickRandomBook();
  if (book) {
    randomResult.textContent = getRandomMessage(book);
  } else {
    randomResult.textContent = "Your Want to Read list is empty. Add some books first!";
  }
});

// Add-book form
bookForm.addEventListener("submit", event => {
  event.preventDefault(); // stop the page from reloading

  const title = document.getElementById("title-input").value.trim();
  const author = document.getElementById("author-input").value.trim();
  const totalPages = Number(document.getElementById("pages-input").value);
  const status = document.getElementById("status-select").value;
  const cover = document.getElementById("cover-input").value.trim();

  // Validation with conditional logic
  if (title === "" || author === "") {
    showFormMessage("Please enter both a title and an author.", "error");
    return;
  }
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    showFormMessage("Total pages must be a whole number of 1 or more.", "error");
    return;
  }
  const isDuplicate = books.some(
    book => book.title.toLowerCase() === title.toLowerCase() &&
            book.author.toLowerCase() === author.toLowerCase()
  );
  if (isDuplicate) {
    showFormMessage("That book is already in your library.", "error");
    return;
  }

  // Build the new book object
  const newBook = {
    id: Date.now(), // unique number based on the current time
    title: title,
    author: author,
    totalPages: totalPages,
    currentPage: status === "Finished" ? totalPages : 0,
    status: status,
    rating: 0,
    review: "",
    cover: cover
  };

  books.push(newBook);
  saveBooks();
  renderAll();
  bookForm.reset();
  showFormMessage(`"${title}" was added to your library!`, "success");
});

/* ---------- Start the app ---------- */
renderAll();