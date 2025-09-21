let cardIdCounter = 1;

// Load any saved cards on page load
window.onload = function() {
  loadCards();
};

function saveCards() {
  const columns = ['backlog', 'todo', 'done'];
  const boardState = {};
  columns.forEach(colId => {
    boardState[colId] = [];
    document.getElementById(colId).querySelectorAll('.card').forEach(card => {
      boardState[colId].push({
        id: card.id,
        text: card.querySelector('.card-text').textContent
      });
    });
  });
  localStorage.setItem('kanban-cards', JSON.stringify(boardState));
  localStorage.setItem('kanban-counter', cardIdCounter);
}

function loadCards() {
  const saved = localStorage.getItem('kanban-cards');
  const counter = localStorage.getItem('kanban-counter');
  if (counter) cardIdCounter = parseInt(counter, 10);
  if (saved) {
    const boardState = JSON.parse(saved);
    ['backlog', 'todo', 'done'].forEach(colId => {
      const column = document.getElementById(colId);
      // Remove any existing cards just in case
      column.querySelectorAll('.card').forEach(card => card.remove());
      (boardState[colId] || []).forEach(cardObj => {
        addCard(cardObj.text, colId, cardObj.id);
      });
    });
  }
}

function addCard(text, columnId, cardId = null) {
  const card = document.createElement('div');
  card.className = 'card';
  card.id = cardId || 'card' + cardIdCounter++;
  card.draggable = true;

  // Card text in a span for easier access
  const cardText = document.createElement('span');
  cardText.className = 'card-text';
  cardText.textContent = text;
  card.appendChild(cardText);

  card.addEventListener('dragstart', ev => {
    ev.dataTransfer.setData('text', ev.target.id);
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'delete-btn';
  delBtn.textContent = 'Del';
  delBtn.title = 'Delete task';
  delBtn.onclick = (e) => {
    e.stopPropagation();
    card.remove();
    saveCards();
  };

  card.appendChild(delBtn);

  document.getElementById(columnId).appendChild(card);
  saveCards();
}

function addTask(columnId) {
  const text = prompt('Enter task:');
  if (text && text.trim() !== '') {
    addCard(text.trim(), columnId);
  }
}

function allowDrop(ev) {
  ev.preventDefault();
}

function drop(ev) {
  ev.preventDefault();
  const id = ev.dataTransfer.getData('text');
  const card = document.getElementById(id);
  if (ev.target.classList.contains('column')) {
    ev.target.appendChild(card);
  } else if (ev.target.classList.contains('card')) {
    ev.target.parentElement.appendChild(card);
  }
  saveCards();
}
