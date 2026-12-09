const STORAGE_BUCKET = 'lesson-files';

async function getLessons(subject = null) {
    let query = supabaseClient.from('lessons').select('*').order('created_at', { ascending: false });
    if (subject) query = query.eq('subject', subject);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

async function getLessonById(id) {
    const { data, error } = await supabaseClient.from('lessons').select('*').eq('id', id).single();
    if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
    }
    return data;
}

function safeFileName(name) {
    return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9._-]/g, '-');
}

async function uploadLessonFiles(fileList, type) {
    const uploaded = [];
    for (const file of Array.from(fileList || [])) {
        if (file.size > 20 * 1024 * 1024) throw new Error(`${file.name} depășește limita de 20 MB.`);
        const path = `${type}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
        const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).upload(path, file, {
            cacheControl: '3600', upsert: false, contentType: file.type || 'application/octet-stream'
        });
        if (error) throw error;
        const { data } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        uploaded.push({ name: file.name, path, url: data.publicUrl, type: file.type });
    }
    return uploaded;
}

async function removeStoredFiles(files) {
    const paths = (files || []).map(file => file.path).filter(Boolean);
    if (!paths.length) return;
    const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).remove(paths);
    if (error) console.warn('Unele fișiere nu au putut fi șterse:', error.message);
}

async function addLesson(lesson) {
    const user = await getCurrentUser();
    const { data, error } = await supabaseClient.from('lessons')
        .insert({ ...lesson, created_by: user.id }).select().single();
    if (error) throw error;
    return data;
}

async function updateLesson(id, lesson) {
    const { data, error } = await supabaseClient.from('lessons')
        .update({ ...lesson, updated_at: new Date().toISOString() })
        .eq('id', id).select().single();
    if (error) throw error;
    return data;
}

async function deleteLesson(id) {
    const lesson = await getLessonById(id);
    if (!lesson) return;
    const { error } = await supabaseClient.from('lessons').delete().eq('id', id);
    if (error) throw error;
    await removeStoredFiles([...(lesson.images || []), ...(lesson.documents || [])]);
}

function createLessonCard(lesson) {
    const card = document.createElement('article');
    card.className = 'lesson-card';
    const image = (lesson.images || [])[0];
    if (image?.url) {
        const img = document.createElement('img');
        img.src = image.url; img.alt = lesson.title; img.loading = 'lazy';
        card.appendChild(img);
    }
    const body = document.createElement('div'); body.className = 'lesson-card-body';
    const tag = document.createElement('span'); tag.className = 'lesson-tag'; tag.textContent = 'Lecție';
    const title = document.createElement('h3'); title.textContent = lesson.title;
    const description = document.createElement('p'); description.textContent = lesson.description || 'Material de studiu EduLab.';
    const link = document.createElement('a'); link.className = 'text-link';
    link.href = `lesson.html?id=${encodeURIComponent(lesson.id)}`; link.textContent = 'Descoperă lecția →';
    body.append(tag, title, description, link); card.appendChild(body);
    return card;
}

async function displayLessons(subject, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<p class="empty-state">Se încarcă lecțiile...</p>';
    try {
        const lessons = await getLessons(subject);
        container.innerHTML = '';
        if (!lessons.length) {
            container.innerHTML = '<p class="empty-state">Nu există încă lecții aici. Revino în curând!</p>';
            return;
        }
        lessons.forEach(lesson => container.appendChild(createLessonCard(lesson)));
        const search = document.getElementById('lessonSearch');
        if (search) search.addEventListener('input', () => {
            const term = search.value.toLocaleLowerCase('ro');
            Array.from(container.children).forEach((card, index) => {
                const lesson = lessons[index];
                card.hidden = !(lesson.title + ' ' + lesson.description + ' ' + lesson.content)
                    .toLocaleLowerCase('ro').includes(term);
            });
        });
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p class="empty-state">Nu am putut încărca lecțiile. Verifică setările Supabase.</p>';
    }
}

async function displayLessonDetails() {
    const container = document.getElementById('lessonDetails');
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) { container.textContent = 'Lipsește identificatorul lecției.'; return; }
    try {
        const lesson = await getLessonById(id);
        if (!lesson) { container.textContent = 'Lecția nu a fost găsită.'; return; }
        document.title = `${lesson.title} – EduLab`;
        document.getElementById('lessonTitle').textContent = lesson.title;
        document.getElementById('lessonDescription').textContent = lesson.description || '';
        document.getElementById('lessonContent').textContent = lesson.content || '';
        const gallery = document.getElementById('lessonGallery');
        (lesson.images || []).forEach(file => {
            const img = document.createElement('img'); img.src = file.url; img.alt = file.name; img.loading = 'lazy'; gallery.appendChild(img);
        });
        const docs = document.getElementById('lessonDocuments');
        if (!(lesson.documents || []).length) docs.textContent = 'Nu sunt documente atașate.';
        (lesson.documents || []).forEach(file => {
            const a = document.createElement('a'); a.className = 'document-item'; a.href = file.url;
            a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `Deschide ${file.name}`; docs.appendChild(a);
        });
    } catch (error) {
        console.error(error); container.textContent = 'A apărut o eroare la încărcarea lecției.';
    }
}
