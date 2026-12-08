document.addEventListener('DOMContentLoaded', async () => {
    const currentUser = await requireAdmin();
    if (!currentUser) return;

    const form = document.getElementById('lessonForm');
    const imageInput = document.getElementById('images');
    const documentInput = document.getElementById('documents');
    const imageList = document.getElementById('selectedImages');
    const documentList = document.getElementById('selectedDocuments');
    const existingImageList = document.getElementById('existingImages');
    const existingDocumentList = document.getElementById('existingDocuments');
    const saveButton = document.getElementById('saveBtn');
    const cancelButton = document.getElementById('cancelEditBtn');
    let editingId = null;
    let currentImages = [];
    let currentDocuments = [];

    function showFiles(input, target) {
        target.innerHTML = '';
        Array.from(input.files).forEach(file => {
            const row = document.createElement('div'); row.className = 'file-row'; row.textContent = file.name; target.appendChild(row);
        });
    }
    imageInput.addEventListener('change', () => showFiles(imageInput, imageList));
    documentInput.addEventListener('change', () => showFiles(documentInput, documentList));

    function showExisting(files, target, removeCallback) {
        target.innerHTML = '';
        files.forEach((file, index) => {
            const row = document.createElement('div'); row.className = 'file-row';
            const name = document.createElement('span'); name.textContent = file.name;
            const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'file-remove'; remove.textContent = 'Elimină';
            remove.addEventListener('click', () => { removeCallback(index); renderExisting(); });
            row.append(name, remove); target.appendChild(row);
        });
    }
    function renderExisting() {
        showExisting(currentImages, existingImageList, i => currentImages.splice(i, 1));
        showExisting(currentDocuments, existingDocumentList, i => currentDocuments.splice(i, 1));
    }
    function resetForm() {
        form.reset(); editingId = null; currentImages = []; currentDocuments = [];
        imageList.innerHTML = ''; documentList.innerHTML = ''; existingImageList.innerHTML = ''; existingDocumentList.innerHTML = '';
        document.getElementById('formTitle').textContent = 'Adaugă o lecție nouă';
        saveButton.textContent = 'Publică lecția'; cancelButton.hidden = true;
    }

    async function refreshLessons() {
        const target = document.getElementById('adminLessons');
        target.innerHTML = '<p class="empty-state">Se încarcă...</p>';
        try {
            const lessons = await getLessons(); target.innerHTML = '';
            document.getElementById('lessonCount').textContent = lessons.length;
            if (!lessons.length) { target.innerHTML = '<p class="empty-state">Nu ai publicat încă nicio lecție.</p>'; return; }
            lessons.forEach(lesson => {
                const card = document.createElement('article'); card.className = 'admin-lesson-card';
                const title = document.createElement('h3'); title.textContent = lesson.title;
                const info = document.createElement('p'); info.textContent = `${lesson.subject} · ${(lesson.images || []).length} imagini · ${(lesson.documents || []).length} documente`;
                const edit = document.createElement('button'); edit.className = 'button button-light'; edit.textContent = 'Editează'; edit.addEventListener('click', () => editLesson(lesson));
                const del = document.createElement('button'); del.className = 'button button-danger'; del.textContent = 'Șterge'; del.addEventListener('click', () => removeLesson(lesson));
                card.append(title, info, edit, del); target.appendChild(card);
            });
        } catch (error) { console.error(error); target.textContent = 'Nu am putut încărca lecțiile.'; }
    }

    async function editLesson(lesson) {
        editingId = lesson.id;
        document.getElementById('title').value = lesson.title;
        document.getElementById('subject').value = lesson.subject;
        document.getElementById('description').value = lesson.description || '';
        document.getElementById('content').value = lesson.content || '';
        currentImages = [...(lesson.images || [])]; currentDocuments = [...(lesson.documents || [])];
        imageInput.value = ''; documentInput.value = ''; imageList.innerHTML = ''; documentList.innerHTML = '';
        renderExisting(); document.getElementById('formTitle').textContent = 'Editează lecția';
        saveButton.textContent = 'Salvează modificările'; cancelButton.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function removeLesson(lesson) {
        if (!confirm(`Ștergi lecția „${lesson.title}”?`)) return;
        try { await deleteLesson(lesson.id); await refreshLessons(); }
        catch (error) { console.error(error); alert(`Nu am putut șterge lecția: ${error.message}`); }
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        saveButton.disabled = true; saveButton.textContent = 'Se publică...';
        let newlyUploadedImages = []; let newlyUploadedDocuments = [];
        try {
            newlyUploadedImages = await uploadLessonFiles(imageInput.files, 'images');
            newlyUploadedDocuments = await uploadLessonFiles(documentInput.files, 'documents');
            const lesson = {
                title: document.getElementById('title').value.trim(),
                subject: document.getElementById('subject').value,
                description: document.getElementById('description').value.trim(),
                content: document.getElementById('content').value.trim(),
                images: [...currentImages, ...newlyUploadedImages],
                documents: [...currentDocuments, ...newlyUploadedDocuments]
            };
            if (!lesson.title || !lesson.subject) throw new Error('Completează titlul și disciplina.');
            if (editingId) await updateLesson(editingId, lesson); else await addLesson(lesson);
            resetForm(); await refreshLessons();
            alert('Lecția a fost salvată cu succes!');
        } catch (error) {
            console.error(error);
            await removeStoredFiles([...newlyUploadedImages, ...newlyUploadedDocuments]);
            alert(`Nu am putut salva lecția. ${error.message}`);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = editingId ? 'Salvează modificările' : 'Publică lecția';
        }
    });
    cancelButton.addEventListener('click', resetForm);
    document.getElementById('logoutBtn').addEventListener('click', logout);
    await refreshLessons();
});
