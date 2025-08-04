document.addEventListener('DOMContentLoaded', async () => {
  const thumbnailTrack = document.getElementById('thumbnail-track');
  const shortsTrack = document.getElementById('shorts-track');
  const longFormTrack = document.getElementById('long-form-track');

  const containers = [
      // UPDATED: Added a 'direction' property to each object
      { element: thumbnailTrack, category: 'Thumbnail', type: 'card', direction: 'scroll-left' },
      { element: shortsTrack, category: 'Shorts/Reels', type: 'video', direction: 'scroll-right' },
      { element: longFormTrack, category: 'Long Form Video', type: 'video', direction: 'scroll-left' }
  ];

  containers.forEach(c => c.element.innerHTML = '<div class="loader-small" style="margin: 2rem auto;"></div>');

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching projects:', error);
    containers.forEach(c => c.element.innerHTML = '<p class="error-message">Could not load projects.</p>');
    return;
  }

  // Populate each container
  containers.forEach(container => {
    const projects = data.filter(p => p.category === container.category);
    container.element.innerHTML = ''; // Clear loading message

    if (projects.length > 0) {
      const populateTrack = (track) => {
        projects.forEach(project => {
          const item = document.createElement('div');
          item.className = 'carousel-item';
          
          let mediaHtml = '';
          if (container.type === 'card') {
            mediaHtml = `<img src="${project.thumbnail_url}" alt="${project.title}" loading="lazy" />`;
          } else { // Video
            mediaHtml = `<video src="${project.thumbnail_url}" muted loop autoplay playsinline></video>`;
          }

          item.innerHTML = `
            <div class="card-media">
              ${mediaHtml}
            </div>
            <div class="card-info">
              <h3 class="card-title">${project.title || 'Untitled'}</h3>
              <p class="card-author">By ${project.author_name || 'Unknown'}</p>
            </div>`;
          track.appendChild(item);
        });
      };
      
      // Duplicate content for seamless scroll effect
      populateTrack(container.element);
      populateTrack(container.element);
      
      // NEW: Add the corresponding scroll animation class to the track
      container.element.classList.add(container.direction);

    } else {
      container.element.innerHTML = `<p class="info-message">No projects in this category yet.</p>`;
    }
  });
});