
const USERS_API = "/api/User";

let allUsers = [];
let editingUserId = null;

async function loadUsers() {
    try {
        const response = await fetch(USERS_API);

        if (!response.ok) {
            throw new Error("Nem sikerült betölteni az olvasókat.");
        }

        const users = await response.json();

        allUsers = users;

        displayUsers(users);
        updateUserStatistics(users);

    } catch (error) {
        console.error("Olvasók betöltési hiba:", error);

        document.getElementById("usersTableBody").textContent =
            "Nem sikerült betölteni az olvasókat.";
    }
}


function displayUsers(users) {
    const tableBody = document.getElementById("usersTableBody");

    tableBody.replaceChildren();

    if (users.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "Nincsenek megjeleníthető olvasók.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    users.forEach(user => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = user.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = user.name;

        const emailCell = document.createElement("td");
        emailCell.textContent = user.email;

        const dateCell = document.createElement("td");
        dateCell.textContent =
            new Date(user.registeredAt).toLocaleDateString("hu-HU");

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Szerkesztés";
        editButton.classList.add("action-btn");
        editButton.addEventListener("click", () => editUser(user));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Törlés";
        deleteButton.classList.add("action-btn");
        deleteButton.addEventListener("click", () => deleteUser(user.id));

        actionsCell.append(editButton, deleteButton);

        row.append(
            idCell,
            nameCell,
            emailCell,
            dateCell,
            actionsCell
        );

        tableBody.appendChild(row);
    });
}


function updateUserStatistics(users) {
    document.getElementById("usersTotal").textContent = users.length;
}


document.getElementById("addUserBtn").addEventListener("click", () => {
    editingUserId = null;

    document.getElementById("userForm").reset();

    document.getElementById("userModalTitle").textContent =
        "Új olvasó felvétele";

    document.getElementById("userModal").style.display = "flex";
});


function closeUserModal() {
    document.getElementById("userModal").style.display = "none";
    document.getElementById("userForm").reset();

    editingUserId = null;
}

document.getElementById("closeUserModal")
    .addEventListener("click", closeUserModal);

document.getElementById("cancelUserModal")
    .addEventListener("click", closeUserModal);


function editUser(user) {
    editingUserId = user.id;

    document.getElementById("userName").value = user.name;
    document.getElementById("userEmail").value = user.email;

    document.getElementById("userModalTitle").textContent =
        "Olvasó szerkesztése";

    document.getElementById("userModal").style.display = "flex";
}


document.getElementById("userForm").addEventListener("submit", async event => {
    event.preventDefault();

    const isEditing = editingUserId !== null;

    const user = {
        name: document.getElementById("userName").value.trim(),
        email: document.getElementById("userEmail").value.trim()
    };

    const url = isEditing
        ? `${USERS_API}/${editingUserId}`
        : USERS_API;

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Nem sikerült menteni az olvasót.");
        }

        alert(isEditing
            ? "Az olvasó adatai sikeresen módosultak!"
            : "Az új olvasó sikeresen regisztrálva!"
        );

        closeUserModal();

        await loadUsers();

    } catch (error) {
        console.error("Mentési hiba:", error);
        alert("Hiba történt: " + error.message);
    }
});


async function deleteUser(id) {
    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt az olvasót?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${USERS_API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Nem sikerült törölni az olvasót.");
        }

        alert("Az olvasó sikeresen törölve!");

        await loadUsers();

    } catch (error) {
        console.error("Törlési hiba:", error);
        alert("Hiba történt: " + error.message);
    }
}


function filterUsers() {
    const searchText = document
        .getElementById("userSearch")
        .value.toLowerCase().trim();

    const filteredUsers = allUsers.filter(user =>
        user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText)
    );

    displayUsers(filteredUsers);
}


document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("userSearch")
        .addEventListener("input", filterUsers);

    loadUsers();
});
