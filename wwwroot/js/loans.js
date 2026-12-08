
const LOANS_API = "/api/Loan";
const LOAN_BOOKS_API = "/api/Book";
const LOAN_USERS_API = "/api/User";


async function loadLoans() {
    try {
        const [activeResponse, returnedResponse, detailsResponse] =
            await Promise.all([
                fetch(`${LOANS_API}/active`),
                fetch(`${LOANS_API}/returned`),
                fetch(`${LOANS_API}/details`)
            ]);

        if (!activeResponse.ok ||
            !returnedResponse.ok ||
            !detailsResponse.ok) {
            throw new Error("Nem sikerült betölteni a kölcsönzéseket.");
        }

        const activeLoans = await activeResponse.json();
        const returnedLoans = await returnedResponse.json();
        const allLoans = await detailsResponse.json();

        displayActiveLoans(activeLoans);
        displayReturnedLoans(returnedLoans);

        updateLoanStatistics(
            allLoans.length,
            activeLoans.length,
            returnedLoans.length
        );

    } catch (error) {
        console.error("Kölcsönzési hiba:", error);
        alert("Nem sikerült betölteni a kölcsönzéseket.");
    }
}


function displayActiveLoans(loans) {
    const tableBody = document.getElementById("activeLoansTableBody");

    tableBody.replaceChildren();

    if (loans.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Nincsenek aktív kölcsönzések.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    loans.forEach(loan => {
        const row = document.createElement("tr");

        const values = [
            loan.loanId,
            loan.bookTitle,
            loan.author,
            loan.userName,
            new Date(loan.loanDate).toLocaleDateString("hu-HU")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionsCell = document.createElement("td");

        const returnButton = document.createElement("button");
        returnButton.textContent = "Visszavétel";
        returnButton.classList.add("action-btn");

        returnButton.addEventListener("click", () => {
            returnBook(loan.loanId);
        });

        actionsCell.appendChild(returnButton);
        row.appendChild(actionsCell);

        tableBody.appendChild(row);
    });
}


function displayReturnedLoans(loans) {
    const tableBody = document.getElementById("returnedLoansTableBody");

    tableBody.replaceChildren();

    if (loans.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Még nincsenek lezárt kölcsönzések.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    loans.forEach(loan => {
        const row = document.createElement("tr");

        const values = [
            loan.loanId,
            loan.bookTitle,
            loan.author,
            loan.userName,
            new Date(loan.loanDate).toLocaleDateString("hu-HU"),
            loan.returnDate
                ? new Date(loan.returnDate).toLocaleDateString("hu-HU")
                : "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });
}


function updateLoanStatistics(total, active, returned) {
    document.getElementById("loansTotal").textContent = total;
    document.getElementById("loansActive").textContent = active;
    document.getElementById("loansReturned").textContent = returned;
}



async function loadLoanOptions() {
    try {
        const [booksResponse, usersResponse] = await Promise.all([
            fetch(LOAN_BOOKS_API),
            fetch(LOAN_USERS_API)
        ]);

        if (!booksResponse.ok || !usersResponse.ok) {
            throw new Error("Nem sikerült betölteni a választási lehetőségeket.");
        }

        const books = await booksResponse.json();
        const users = await usersResponse.json();

        const bookSelect = document.getElementById("loanBook");
        const userSelect = document.getElementById("loanUser");

        bookSelect.replaceChildren();
        userSelect.replaceChildren();

        const bookPlaceholder = document.createElement("option");
        bookPlaceholder.value = "";
        bookPlaceholder.textContent = "Válassz könyvet...";
        bookSelect.appendChild(bookPlaceholder);

        const userPlaceholder = document.createElement("option");
        userPlaceholder.value = "";
        userPlaceholder.textContent = "Válassz olvasót...";
        userSelect.appendChild(userPlaceholder);

        books.filter(book => book.isAvailable).forEach(book => {
            const option = document.createElement("option");

            option.value = book.id;
            option.textContent = `${book.title} - ${book.author}`;

            bookSelect.appendChild(option);
        });

        users.forEach(user => {
            const option = document.createElement("option");

            option.value = user.id;
            option.textContent = user.name;

            userSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Választómezők betöltési hiba:", error);
        alert("Nem sikerült betölteni a könyveket vagy az olvasókat.");
    }
}


document.getElementById("addLoanBtn").addEventListener("click", async () => {
    await loadLoanOptions();

    document.getElementById("loanModal").style.display = "flex";
});



function closeLoanModal() {
    document.getElementById("loanModal").style.display = "none";
    document.getElementById("loanForm").reset();
}

document.getElementById("closeLoanModal")
    .addEventListener("click", closeLoanModal);

document.getElementById("cancelLoanModal")
    .addEventListener("click", closeLoanModal);

async function returnBook(loanId) {
    const confirmed = confirm(
        "Biztosan visszavetted ezt a könyvet?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${LOANS_API}/return/${loanId}`,
            {
                method: "POST"
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Nem sikerült visszavenni a könyvet.");
        }

        alert("A könyv sikeresen visszavéve!");

        await loadLoans();

    } catch (error) {
        console.error("Visszavételi hiba:", error);
        alert("Hiba történt: " + error.message);
    }
}

document.getElementById("loanForm").addEventListener("submit", async event => {
    event.preventDefault();

    const bookId = document.getElementById("loanBook").value;
    const userId = document.getElementById("loanUser").value;

    try {
        const response = await fetch(
            `${LOANS_API}/borrow?bookId=${bookId}&userId=${userId}`,
            {
                method: "POST"
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Nem sikerült elindítani a kölcsönzést.");
        }

        alert("A kölcsönzés sikeresen létrejött!");

        closeLoanModal();

        await loadLoans();

    } catch (error) {
        console.error("Kölcsönzési hiba:", error);
        alert("Hiba történt: " + error.message);
    }
});


document.addEventListener("DOMContentLoaded", () => {
    loadLoans();
});
