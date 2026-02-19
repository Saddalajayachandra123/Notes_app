let notes = JSON.parse(localStorage.getItem('notes')) || [];
let editingId = null;

const modal = document.getElementById('noteModal');
const addNoteBtn = document.getElementById('addNoteBtn');
const closeBtn = document.querySelector('.close');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const cancelBtn = document.getElementById('cancelBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const searchInput = document.getElementById('searchInput');
const notesGrid = document.getElementById('notesGrid');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const modalTitle = document.getElementById('modalTitle');

function saveToLocalStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function openModal(isEdit = false, note = null) {
    modal.style.display = 'block';
    if (isEdit && note) {
        modalTitle.textContent = 'Edit Note';
        noteTitle.value = note.title;
        noteContent.value = note.content;
        editingId = note.id;
    } else {
        modalTitle.textContent = 'Create New Note';
        noteTitle.value = '';
        noteContent.value = '';
        editingId = null;
    }
    noteTitle.focus();
}

function closeModal() {
    modal.style.display = 'none';
    noteTitle.value = '';
    noteContent.value = '';
    editingId = null;
}

function saveNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title || !content) {
        alert('Please fill in both title and content!');
        return;
    }

    if (editingId) {
        const note = notes.find(n => n.id === editingId);
        note.title = title;
        note.content = content;
        note.updatedAt = Date.now();
    } else {
        const newNote = {
            id: generateId(),
            title,
            content,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            pinned: false
        };
        notes.unshift(newNote);
    }

    saveToLocalStorage();
    closeModal();
    renderNotes();
}

function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(note => note.id !== id);
        saveToLocalStorage();
        renderNotes();
    }
}

function togglePin(id) {
    const note = notes.find(n => n.id === id);
    note.pinned = !note.pinned;
    notes.sort((a, b) => b.pinned - a.pinned);
    saveToLocalStorage();
    renderNotes();
}

function clearAllNotes() {
    if (notes.length === 0) {
        alert('No notes to clear!');
        return;
    }
    if (confirm('Are you sure you want to delete ALL notes? This cannot be undone!')) {
        notes = [];
        saveToLocalStorage();
        renderNotes();
    }
}

function searchNotes(query) {
    const filtered = notes.filter(note => 
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.content.toLowerCase().includes(query.toLowerCase())
    );
    renderNotes(filtered);
}

function renderNotes(notesToRender = notes) {
    notesGrid.innerHTML = '';

    if (notesToRender.length === 0) {
        notesGrid.innerHTML = '<div class="empty-state">No notes found. Create your first note!</div>';
        return;
    }

    notesToRender.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = `note-card ${note.pinned ? 'pinned' : ''}`;
        
        noteCard.innerHTML = `
            <div class="note-header">
                <h3 class="note-title">${escapeHtml(note.title)}</h3>
                <div class="note-actions">
                    <button class="icon-btn pin-btn" onclick="togglePin('${note.id}')" title="${note.pinned ? 'Unpin' : 'Pin'}">
                        ${note.pinned ? '📌' : '📍'}
                    </button>
                    <button class="icon-btn edit-btn" onclick="editNote('${note.id}')" title="Edit">✏️</button>
                    <button class="icon-btn delete-btn" onclick="deleteNote('${note.id}')" title="Delete">🗑️</button>
                </div>
            </div>
            <p class="note-content">${escapeHtml(note.content)}</p>
            <div class="note-date">${formatDate(note.updatedAt)}</div>
        `;

        notesGrid.appendChild(noteCard);
    });
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    openModal(true, note);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

addNoteBtn.addEventListener('click', () => openModal());
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
saveNoteBtn.addEventListener('click', saveNote);
clearAllBtn.addEventListener('click', clearAllNotes);

searchInput.addEventListener('input', (e) => {
    searchNotes(e.target.value);
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'block') {
        closeModal();
    }
});

notes.sort((a, b) => b.pinned - a.pinned);
renderNotes();
