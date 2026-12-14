let tickets = [];
let ticketCounter = 0;

const form = document.getElementById('supportForm');
const tableBody = document.getElementById('ticketsTableBody');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterSelect = document.getElementById('filterSelect');
const descriptionTextarea = document.getElementById('description');
const charCountDiv = document.querySelector('.char-count');

// Живой счетчик символов в описании
descriptionTextarea.addEventListener('input', function() {
    charCountDiv.textContent = `${this.value.length} / 500`;
});

form.addEventListener('submit', function(e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const room = document.getElementById('room').value.trim();
    const email = document.getElementById('email').value.trim();
    const category = document.getElementById('category').value;
    const priority = document.getElementById('priority').value;
    const description = descriptionTextarea.value.trim();

    if (!fullName || !room || !email || !category || !priority) {
        alert('Пожалуйста, заполните все обязательные поля.');
        return;
    }
    if (!email.includes('@')) {
        alert('Email должен содержать символ @');
        return;
    }
    if (description.length < 10) {
        alert('Описание проблемы должно содержать минимум 10 символов.');
        return;
    }

    ticketCounter++;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('ru-RU') + ' ' + 
                          now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    const newTicket = {
        id: ticketCounter,
        fullName: fullName,
        room: room,
        email: email,
        category: category,
        priority: priority,
        description: description,
        date: formattedDate,
        status: 'Новая'
    };

    tickets.push(newTicket);
    form.reset();
    charCountDiv.textContent = '0 / 500';
    renderTicketsTable();
});

function renderTicketsTable() {
    tableBody.innerHTML = '';

    const searchText = searchInput.value.toLowerCase().trim();
    const filterValue = filterSelect.value;

    const filtered = tickets.filter(ticket => {
        const matchesFilter = (filterValue === 'Все') || (ticket.status === filterValue);
        const matchesSearch = !searchText || 
            ticket.fullName.toLowerCase().includes(searchText) ||
            ticket.category.toLowerCase().includes(searchText) ||
            ticket.description.toLowerCase().includes(searchText);
        return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:20px;">Заявок пока нет</td></tr>`;
        return;
    }

    filtered.forEach(ticket => {
        const tr = document.createElement('tr');

        // №
        const tdId = document.createElement('td');
        tdId.textContent = ticket.id;
        tr.appendChild(tdId);

        // Пользователь
        const tdUser = document.createElement('td');
        tdUser.className = 'user-info-cell';
        tdUser.innerHTML = `<strong>${escapeHTML(ticket.fullName)}</strong><br><span style="font-size:0.8rem; color:#4a5568;">Каб. ${escapeHTML(ticket.room)}</span><span class="user-email">${escapeHTML(ticket.email)}</span>`;
        tr.appendChild(tdUser);

        // Категория
        const tdCat = document.createElement('td');
        tdCat.textContent = ticket.category;
        tr.appendChild(tdCat);

        // Приоритет
        const tdPrio = document.createElement('td');
        const prioSpan = document.createElement('span');
        prioSpan.className = `prio-badge ${ticket.priority}`;
        prioSpan.textContent = ticket.priority;
        tdPrio.appendChild(prioSpan);
        tr.appendChild(tdPrio);

        // Статус
        const tdStatus = document.createElement('td');
        const statusSpan = document.createElement('span');
        statusSpan.className = `status-text ${ticket.status === 'Выполнено' ? 'completed' : 'new'}`;
        statusSpan.textContent = ticket.status;
        tdStatus.appendChild(statusSpan);
        tr.appendChild(tdStatus);

        // Дата создания
        const tdDate = document.createElement('td');
        tdDate.textContent = ticket.date;
        tr.appendChild(tdDate);

        // Действия (Кнопка + Стрелочка)
        const tdAction = document.createElement('td');
        const containerDiv = document.createElement('div');
        containerDiv.className = 'action-cell-container';

        const btn = document.createElement('button');
        btn.className = 'btn-complete';
        btn.textContent = 'Выполнено';
        
        if (ticket.status === 'Выполнено') {
            btn.disabled = true;
            btn.style.backgroundColor = '#e2e8f0';
            btn.style.color = '#94a3b8';
        } else {
            btn.addEventListener('click', function() {
                ticket.status = 'Выполнено';
                renderTicketsTable();
            });
        }
        
        const arrow = document.createElement('span');
        arrow.className = 'arrow-indicator';
        arrow.textContent = ' ❯';

        containerDiv.appendChild(btn);
        containerDiv.appendChild(arrow);
        tdAction.appendChild(containerDiv);
        tr.appendChild(tdAction);

        tableBody.appendChild(tr);
    });
}

function escapeHTML(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

searchBtn.addEventListener('click', renderTicketsTable);
filterSelect.addEventListener('change', renderTicketsTable);
searchInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') renderTicketsTable();
});