const API_URL = "/api";

async function loadDashboard() {
    await loadBookStatistics();
    await loadUserStatistics();
    await loadLoanStatistics();
}

async function loadBookStatistics() {
    try {
        const response = await fetch(`${API_URL}/Book`);

        if (!response.ok) {
            throw new Error("Nem sikerült a könyveket lekérni.");
        }

        const books = await response.json();

        const totalBooks = books.length;
        const availableBooks = books.filter(book => book.isAvailable).length;

        document.getElementById("totalBooks").textContent = totalBooks;
        document.getElementById("availableBooks").textContent = availableBooks;

    } catch (error) {
        console.error("Könyvlekérési hiba: ", error);
    }
}

async function loadUserStatistics() {
    try {
        const response = await fetch(`${API_URL}/User`);

        if (!response.ok) {
            throw new Error("Nem sikerült a felhasználókat lekérni.");
        }

        const users = await response.json();

        const totalUsers = users.length;

        document.getElementById("totalUsers").textContent = totalUsers;
    } catch (error) {
        console.error("Felhasználók lekérése hiba: ", error);
    }
}

async function loadLoanStatistics() {
    try {
        const [activeResponse, detailsResponse] = await Promise.all([
            fetch(`${API_URL}/Loan/active`),
            fetch(`${API_URL}/Loan/details`)
        ]);

        if (!activeResponse.ok || !detailsResponse.ok) {
            throw new Error("Nem sikerült lekérni a kölcsönzéseket.");
        }

        const activeLoans = await activeResponse.json();
        const allLoans = await detailsResponse.json();

        document.getElementById("activeLoans").textContent =
            activeLoans.length;

        allLoans.sort((a, b) =>
            new Date(b.loanDate) - new Date(a.loanDate)
        );

        displayRecentLoans(allLoans.slice(0, 5));

    } catch (error) {
        console.error("Kölcsönzések lekérési hiba:", error);
    }
}

function displayRecentLoans(loans) {
    const tableBody = document.getElementById("recentLoans");

    tableBody.replaceChildren();

    if (loans.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "Még nincsenek kölcsönzések.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    loans.forEach(loan => {
        const row = document.createElement("tr");

        const values = [
            loan.bookTitle,
            loan.userName,
            new Date(loan.loanDate).toLocaleDateString("hu-HU"),
            loan.isReturned ? "Visszahozva" : "Kölcsönözve"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 3) {
                cell.classList.add(
                    loan.isReturned
                        ? "status-available"
                        : "status-borrowed"
                );
            }

            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });
}


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const selectedPage = link.dataset.page;

        document.querySelectorAll(".page-section").forEach(page => {
            page.style.display = "none";
        });

        const page = document.getElementById(selectedPage + "Page");

        if (page) {
            page.style.display = "block";
        }

        document.querySelectorAll(".nav-link").forEach(navLink => {
            navLink.classList.remove("active");
        });

        link.classList.add("active");

    });

});

document.addEventListener("DOMContentLoaded", () => { loadDashboard(); });