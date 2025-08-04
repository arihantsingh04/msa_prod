// js/portfolio.js

import { db, collection, getDocs, query, orderBy } from './firebase.js';

document.addEventListener('DOMContentLoaded', async () => {
    const portfolioGrid = document.getElementById('portfolioGrid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectModal = document.getElementById('projectModal');
    const closeModalButton = document.querySelector('.close-button');
    const modalTitle = document.getElementById('modalTitle');
    const modalCategory = document.getElementById('modalCategory');
    const modalThumbnail = document.getElementById('modalThumbnail');
    const modalVideoEmbed = document.getElementById('modalVideoEmbed');
    const modalDescription = document.getElementById('modalDescription');
    const modalClient = document.getElementById('modalClient'); // Placeholder in HTML, remove if not used in Firestore
    const modalTools = document.getElementById('modalTools'); // Placeholder in HTML, remove if not used in Firestore
    const modalTags = document.getElementById('modalTags');

    let allProjects = []; // Store all fetched projects for filtering

    // Fetch projects from Firestore
    const fetchProjects = async () => {
        portfolioGrid.innerHTML = '<p class="loading-message">Loading amazing projects...</p>'; // Loading indicator
        try {
            const projectsCol = collection(db, "projects");
            const q = query(projectsCol, orderBy("createdAt", "desc")); // Order by creation date
            const projectSnapshot = await getDocs(q);
            allProjects = []; // Clear previous projects
            projectSnapshot.forEach(doc => {
                allProjects.push({ id: doc.id, ...doc.data() });
            });
            displayProjects(allProjects); // Display all projects initially
        } catch (error) {
            console.error("Error fetching projects for portfolio:", error);
            portfolioGrid.innerHTML = '<p class="error-message">Failed to load projects. Please try again later.</p>';
        }
    };

    // Display projects in the grid
    const displayProjects = (projectsToDisplay) => {
        portfolioGrid.innerHTML = ''; // Clear existing content
        if (projectsToDisplay.length === 0) {
            portfolioGrid.innerHTML = '<p class="no-projects-message">No projects found for this category.</p>';
            return;
        }

        projectsToDisplay.forEach(project => {
            const projectCard = document.createElement('div');
            projectCard.classList.add('project-card', 'glassmorphic');
            // Ensure category is lowercase and hyphenated for data-category
            projectCard.dataset.category = project.category ? project.category.toLowerCase().replace(/\s/g, '') : 'uncategorized';

            projectCard.innerHTML = `
                <img src="${project.thumbnailURL || 'assets/placeholder.jpg'}" alt="${project.title}">
                <div class="card-overlay">
                    <h3>${project.title}</h3>
                    <p>${project.category || 'Uncategorized'}</p>
                    <span class="view-project-btn">View Project</span>
                </div>
            `;
            portfolioGrid.appendChild(projectCard);

            // Add event listener to open modal
            projectCard.addEventListener('click', () => openProjectModal(project));
        });

        // Apply GSAP scroll animations to newly added cards
        gsap.utils.toArray(".project-card").forEach(card => {
            gsap.from(card, {
                opacity: 0,
                y: 80,
                scale: 0.9,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: card,
                    start: "top 90%", // When top of card hits 90% of viewport
                    end: "top 70%",
                    toggleActions: "play none none reverse", // Play on scroll in, reverse on scroll out
                }
            });
        });
    };

    // Filter projects
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            const category = e.target.dataset.category;
            const filteredProjects = category === 'all'
                ? allProjects
                : allProjects.filter(project =>
                    // Match category after formatting to lowercase and removing spaces
                    project.category && project.category.toLowerCase().replace(/\s/g, '') === category
                  );
            displayProjects(filteredProjects);
        });
    });

    // Open Project Modal
    const openProjectModal = (project) => {
        modalTitle.textContent = project.title || 'Project Title';
        modalCategory.textContent = project.category || 'Category';
        modalDescription.textContent = project.description || 'No description available.';

        // Client and Tools (if these fields are in your Firestore data)
        modalClient.textContent = project.client || 'N/A';
        modalTools.textContent = (project.toolsUsed || ['Various']).join(', '); // Assuming toolsUsed is an array, if not, adjust
        modalTags.textContent = (project.tags || []).join(', ');


        // Handle Thumbnail and Video Embed
        modalThumbnail.style.display = 'none';
        modalVideoEmbed.style.display = 'none';
        modalVideoEmbed.innerHTML = ''; // Clear previous embed
        modalVideoEmbed.style.paddingBottom = '56.25%'; // Default 16:9 aspect ratio for normal videos
        modalVideoEmbed.style.width = '100%'; // Default width

        if (project.videoURL) {
            // Regex to check for YouTube URLs
            // Standard YouTube video IDs are 11 characters. Shorts often use the same ID format but are accessed via /shorts/
            const youtubeStandardRegex = /(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|v\/|)([a-zA-Z0-9_-]{11})(?:\S+)?/;
            const youtubeShortsRegex = /(?:https?:\/\/)?(?:www\.)?(?:m\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})(?:\S+)?/;
            const vimeoRegex = /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(?:channels\/\w+\/)?(\d+)/;

            let embedHtml = '';
            let isShorts = false;

            if (youtubeShortsRegex.test(project.videoURL)) {
                const match = project.videoURL.match(youtubeShortsRegex);
                const youtubeId = match && match[1] ? match[1] : null;
                if (youtubeId) {
                    embedHtml = `<iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&controls=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                    isShorts = true;
                }
            } else if (youtubeStandardRegex.test(project.videoURL)) {
                const match = project.videoURL.match(youtubeStandardRegex);
                const youtubeId = match && match[1] ? match[1] : null;
                if (youtubeId) {
                    embedHtml = `<iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&controls=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                }
            } else if (vimeoRegex.test(project.videoURL)) {
                const match = project.videoURL.match(vimeoRegex);
                const vimeoId = match && match[1] ? match[1] : null;
                if (vimeoId) {
                    embedHtml = `<iframe src="https://player.vimeo.com/video/${vimeoId}?autoplay=0&loop=0&byline=0&portrait=0" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
                }
            }
            // Add other video platforms if needed here

            if (embedHtml) {
                modalVideoEmbed.innerHTML = embedHtml;
                modalVideoEmbed.style.display = 'block';

                if (isShorts) {
                    // For Shorts, adjust aspect ratio to vertical (e.g., 9:16 or similar)
                    modalVideoEmbed.style.paddingBottom = 'calc(100% / 0.5625)'; // This is 177.77% (vertical 9:16)
                    modalVideoEmbed.style.maxWidth = '400px'; // Limit width for vertical videos
                    modalVideoEmbed.style.margin = '0 auto 30px'; // Center it
                } else {
                    // For standard videos, reset to 16:9
                    modalVideoEmbed.style.paddingBottom = '56.25%';
                    modalVideoEmbed.style.maxWidth = 'unset'; // Remove max-width
                    modalVideoEmbed.style.margin = '0 0 30px 0'; // Reset margin
                }

            } else if (project.thumbnailURL) { // Fallback to thumbnail if video URL is invalid/not handled
                modalThumbnail.src = project.thumbnailURL;
                modalThumbnail.style.display = 'block';
            } else {
                 modalThumbnail.src = 'assets/placeholder.jpg'; // Ultimate fallback
                 modalThumbnail.style.display = 'block';
            }

        } else if (project.thumbnailURL) {
            modalThumbnail.src = project.thumbnailURL;
            modalThumbnail.style.display = 'block';
        } else {
             modalThumbnail.src = 'assets/placeholder.jpg'; // Fallback
             modalThumbnail.style.display = 'block';
        }

        projectModal.classList.add('active'); // Show modal
        gsap.from(projectModal.querySelector('.modal-content'), {
            scale: 0.7,
            opacity: 0,
            duration: 0.4,
            ease: "back.out(1.7)"
        });
    };

    // Close Project Modal
    closeModalButton.addEventListener('click', () => {
        gsap.to(projectModal.querySelector('.modal-content'), {
            scale: 0.7,
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => {
                projectModal.classList.remove('active');
                modalVideoEmbed.innerHTML = ''; // Stop video playback
            }
        });
    });

    // Close modal on outside click
    projectModal.addEventListener('click', (e) => {
        if (e.target === projectModal) {
            gsap.to(projectModal.querySelector('.modal-content'), {
                scale: 0.7,
                opacity: 0,
                duration: 0.3,
                ease: "power2.in",
                onComplete: () => {
                    projectModal.classList.remove('active');
                    modalVideoEmbed.innerHTML = ''; // Stop video playback
                }
            });
        }
    });

    // Initial fetch of projects when portfolio page loads
    fetchProjects();
});