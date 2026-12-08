const modal = document.getElementById("bookModal");

const addButton = document.getElementById("addBookBtn");
const closeButton = document.getElementById("closeBookModal");
const cancelButton = document.getElementById("cancelBookModal");
const tableBody = document.getElementById("booksTableBody");

const totalB = document.getElementById("booksTotal")
const availableB = document.getElementById("booksAvailable")
const borrowedB = document.getElementById("booksBorrowed")

const bookSearch = document.getElementById("bookSearch")

const BOOKS_API = "/api/Book";

let editingBookId = null;
let editingBookIsAvailable = true;
let allBooks = [];

async function loadBooks() {
    try {
        const response = await fetch(BOOKS_API);

        if (!response.ok) {
            throw new Error("Nem sikerült betölteni a könyveket.");
        }

        const books = await response.json();
        allBooks = books;

        displayBooks(books);
        updateBookStatistics(books);

    } catch (error) {
        console.error("Könyvek betöltési hiba:", error);

        tableBody.textContent = "Nem sikerült betölteni a könyveket.";
    }
}

function displayBooks(books) {
    tableBody.replaceChildren();

    if (books.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Nincsenek megjeleníthető könyvek.";

        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    books.forEach(book => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = book.id;

        const titleCell = document.createElement("td");
        titleCell.textContent = book.title;

        const authorCell = document.createElement("td");
        authorCell.textContent = book.author;

        const yearCell = document.createElement("td");
        yearCell.textContent = book.publishedYear;

        const statusCell = document.createElement("td");

        if (book.isAvailable) {
            statusCell.textContent = "Elérhető";
            statusCell.classList.add("status-available");
        } else {
            statusCell.textContent = "Kölcsönözve";
            statusCell.classList.add("status-borrowed");
        }

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Szerkesztés";
        editButton.classList.add("action-btn");
        editButton.dataset.id = book.id;

        editButton.addEventListener("click", () => {
            editBook(book);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Törlés";
        deleteButton.classList.add("action-btn");
        deleteButton.dataset.id = book.id;

        deleteButton.addEventListener("click", () => {
            deleteBook(book.id);
        });

        actionsCell.append(editButton, deleteButton);

        row.append(
            idCell,
            titleCell,
            authorCell,
            yearCell,
            statusCell,
            actionsCell
        );

        tableBody.appendChild(row);
    });
}

function updateBookStatistics(books) {
    const total = books.length;

    const available = books.filter(book =>
        book.isAvailable
    ).length;

    const borrowed = books.filter(book =>
        !book.isAvailable
    ).length;

    totalB.textContent = total;
    availableB.textContent = available;
    borrowedB.textContent = borrowed;
}

function filterBooks() {
    const searchText = bookSearch
        .value
        .toLowerCase()
        .trim();

    const selectedYear = document.getElementById("bookYearFilter").value;
    const selectedAvailability = document.getElementById("bookAvailabilityFilter").value;

    const filteredBooks = allBooks.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText);

        const matchesYear =
            selectedYear === "" ||
            book.publishedYear.toString() === selectedYear;

        const matchesAvailability =
            selectedAvailability === "" ||
            book.isAvailable.toString() === selectedAvailability;

        return matchesSearch && matchesYear && matchesAvailability;
    });

    displayBooks(filteredBooks);
}

function editBook(book) {

    editingBookId = book.id;
    editingBookIsAvailable = book.isAvailable;

    document.getElementById("bookModalTitle").textContent =
        "Könyv szerkesztése";

    document.getElementById("bookTitle").value = book.title;
    document.getElementById("bookAuthor").value = book.author;
    document.getElementById("bookPublishedYear").value = book.publishedYear;

    modal.style.display = "flex";
}

async function deleteBook(id) {
    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt a könyvet?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${BOOKS_API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Nem sikerült törölni a könyvet.");
        }

        alert("A könyv sikeresen törölve!");

        await loadBooks();

    } catch (error) {
        console.error("Törlési hiba:", error);
        alert("Hiba történt: " + error.message);
    }
}

document.getElementById("bookForm").addEventListener("submit", async event => {

    event.preventDefault();
    const isEditing = editingBookId !== null;

    const book = {
        title: document.getElementById("bookTitle").value.trim(),
        author: document.getElementById("bookAuthor").value.trim(),
        publishedYear: Number(document.getElementById("bookPublishedYear").value),
        isAvailable: isEditing ? editingBookIsAvailable : true
    };


    const url = isEditing
        ? `${BOOKS_API}/${editingBookId}`
        : BOOKS_API;

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(book)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Nem sikerült menteni a könyvet.");
        }

        alert(isEditing
            ? "A könyv adatai sikeresen módosultak!"
            : "A könyv sikeresen felkerült a könyvtárba!"
        );

        document.getElementById("bookModal").style.display = "none";

        document.getElementById("bookForm").reset();

        editingBookId = null;

        document.getElementById("bookModalTitle").textContent =
            "Új könyv felvétele";

        await loadBooks();

    } catch (error) {
        console.error("Mentési hiba:", error);
        alert("Hiba történt: " + error.message);
    }

});

function closeModal() {
    modal.style.display = "none";
}

closeButton.addEventListener("click", closeModal);
cancelButton.addEventListener("click", closeModal);

addButton.addEventListener("click", () => {
    modal.style.display = "flex";
});

document.addEventListener("DOMContentLoaded", () => {
    loadBooks();

    document.getElementById("bookSearch")
        .addEventListener("input", filterBooks);

    document.getElementById("bookYearFilter")
        .addEventListener("change", filterBooks);

    document.getElementById("bookAvailabilityFilter")
        .addEventListener("change", filterBooks);
});