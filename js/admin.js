document.addEventListener('DOMContentLoaded', () => {
    // --- Get Elements ---
    const authSection = document.getElementById('authSection');
    const loggedInContent = document.getElementById('loggedInContent');
    const loginForm = document.getElementById('loginForm');
    const uploadForm = document.getElementById('uploadForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const uploadBtn = document.getElementById('uploadBtn');
    const authMsg = document.getElementById('authMsg');
    const uploadMsg = document.getElementById('uploadMsg');
    const projectListContainer = document.getElementById('projectList');

    // Edit Modal Elements
    const editModal = document.getElementById('editModal');
    const editForm = document.getElementById('editForm');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const saveChangesBtn = document.getElementById('saveChangesBtn');
    const editMsg = document.getElementById('editMsg');

    let currentProjects = [];

    // --- Helper Functions ---
    const showMessage = (element, text, isError = false) => {
        element.textContent = text;
        element.style.color = isError ? '#ff6b6b' : '#6bff9d';
        element.style.display = 'block';
    };
    const hideMessage = (element) => {
        element.style.display = 'none';
        element.textContent = '';
    };

    // --- Project Management Functions ---
    const fetchAndDisplayProjects = async () => {
        projectListContainer.innerHTML = '<div class="loader-small"></div>';
        const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });

        if (error) {
            projectListContainer.innerHTML = '<p class="error-message">Could not load projects.</p>';
            return;
        }
        currentProjects = data;
        renderProjectList();
    };

    const renderProjectList = () => {
        projectListContainer.innerHTML = '';
        if (currentProjects.length === 0) {
            projectListContainer.innerHTML = '<p class="info-message">No projects found.</p>';
            return;
        }
        currentProjects.forEach(project => {
            const projectItem = document.createElement('div');
            projectItem.className = 'project-list-item';
            projectItem.innerHTML = `
                <img src="${project.thumbnail_url}" alt="${project.title}" class="item-thumbnail">
                <div class="item-details">
                    <p class="item-title">${project.title || 'No Title'}</p>
                    <p class="item-category">${project.category || 'No Category'}</p>
                </div>
                <div class="item-actions">
                    <button class="edit-btn" data-id="${project.id}">Edit</button>
                    <button class="delete-btn" data-id="${project.id}">Delete</button>
                </div>
            `;
            projectListContainer.appendChild(projectItem);
        });
    };

    const handleDeleteProject = async (projectId) => {
        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            return;
        }
        const { error } = await supabase.from('projects').delete().eq('id', projectId);
        if (error) {
            alert('Error deleting project: ' + error.message);
        } else {
            fetchAndDisplayProjects();
        }
    };

    const handleOpenEditModal = (projectId) => {
        const project = currentProjects.find(p => p.id == projectId);
        if (!project) return;
        
        hideMessage(editMsg);
        document.getElementById('edit_project_id').value = project.id;
        document.getElementById('edit_title').value = project.title;
        document.getElementById('edit_author_name').value = project.author_name;
        document.getElementById('edit_category').value = project.category;
        editModal.style.display = 'flex';
    };

    // --- Event Listeners ---
    projectListContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            handleDeleteProject(e.target.dataset.id);
        }
        if (e.target.classList.contains('edit-btn')) {
            handleOpenEditModal(e.target.dataset.id);
        }
    });

    closeModalBtn.addEventListener('click', () => editModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target == editModal) {
            editModal.style.display = 'none';
        }
    });

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveLoader = saveChangesBtn.querySelector('.loader');
        const saveBtnText = saveChangesBtn.querySelector('.btn-text');
        saveLoader.style.display = 'block';
        saveBtnText.style.display = 'none';
        
        const projectId = document.getElementById('edit_project_id').value;
        const updatedData = {
            title: document.getElementById('edit_title').value,
            author_name: document.getElementById('edit_author_name').value,
            category: document.getElementById('edit_category').value,
        };

        const { error } = await supabase.from('projects').update(updatedData).eq('id', projectId);

        if (error) {
            showMessage(editMsg, 'Error updating project: ' + error.message, true);
        } else {
            showMessage(editMsg, 'Project updated successfully!');
            fetchAndDisplayProjects();
            setTimeout(() => {
                editModal.style.display = 'none';
            }, 1500);
        }
        saveLoader.style.display = 'none';
        saveBtnText.style.display = 'block';
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideMessage(authMsg);
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            showMessage(authMsg, 'Login failed: ' + error.message, true);
        } else {
            authSection.style.display = 'none';
            loggedInContent.style.display = 'block';
            fetchAndDisplayProjects();
        }
    });

    logoutBtn.addEventListener('click', async () => {
        await supabase.auth.signOut();
        loggedInContent.style.display = 'none';
        authSection.style.display = 'block';
    });

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideMessage(uploadMsg);
        const uploadLoader = uploadBtn.querySelector('.loader');
        const uploadBtnText = uploadBtn.querySelector('.btn-text');
        uploadLoader.style.display = 'block';
        uploadBtnText.style.display = 'none';

        const title = document.getElementById('title').value.trim();
        const author_name = document.getElementById('author_name').value.trim();
        const category = document.getElementById('category').value;
        const file = document.getElementById('thumbnail').files[0];

        if (!title || !author_name || !category || !file) {
            showMessage(uploadMsg, 'Please fill all required fields.', true);
            uploadLoader.style.display = 'none';
            uploadBtnText.style.display = 'block';
            return;
        }

        const fileName = `project-${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage.from('thumbnails').upload(fileName, file);

        if (uploadError) {
            showMessage(uploadMsg, 'File upload failed: ' + uploadError.message, true);
            uploadLoader.style.display = 'none';
            uploadBtnText.style.display = 'block';
            return;
        }
        
        const { data: { publicUrl } } = supabase.storage.from('thumbnails').getPublicUrl(fileName);

        const { error: insertError } = await supabase.from('projects').insert([{ title, author_name, category, thumbnail_url: publicUrl }]);

        if (insertError) {
            showMessage(uploadMsg, 'Database error: ' + insertError.message, true);
        } else {
            showMessage(uploadMsg, 'Project uploaded successfully!');
            uploadForm.reset();
            document.getElementById('fileName').textContent = 'Select Image/Video File...';
            fetchAndDisplayProjects();
        }
        uploadLoader.style.display = 'none';
        uploadBtnText.style.display = 'block';
    });
    
    // --- Initial Check ---
    supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
            authSection.style.display = 'none';
            loggedInContent.style.display = 'block';
            fetchAndDisplayProjects();
        } else {
            authSection.style.display = 'block';
            loggedInContent.style.display = 'none';
        }
    });
});
