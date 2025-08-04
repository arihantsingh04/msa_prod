gsap.registerPlugin(ScrollTrigger);

// --- MASTER TIMELINE FOR INTRO ANIMATION (PAGE LOAD) ---
const intro = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });

// Split the hero title into individual characters and animate them
document.querySelectorAll('.hero-title-line').forEach((line, lineIndex) => {
    const text = line.textContent;
    const splitText = text.split("").map(char => `<span>${char === ' ' ? '&nbsp;' : char}</span>`).join("");
    line.innerHTML = splitText;
    
    intro.from(line.querySelectorAll('span'), {
        y: 60,
        opacity: 0,
        rotationZ: -10,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.05
    }, lineIndex === 0 ? "-=0.5" : "-=0.7");
});

gsap.set('.hero-content h1', { autoAlpha: 1 });


// Build the rest of the intro animation sequence
intro.from('.navbar', {
        y: '-100%',
        opacity: 0,
        duration: 1.5
    }, 0)
    .from(['.hero-content p', '.hero-buttons'], {
        opacity: 0,
        y: 30,
        stagger: 0.2
    }, "-=0.6")
    .from('.side-icon', {
        opacity: 0,
        scale: 0.5,
        y: 20,
        stagger: 0.1,
        ease: 'power3.out'
    }, "-=0.8");


// --- SCROLL-BASED ANIMATIONS ---

// 1. Icon exit animation
const leftIcons = document.querySelectorAll('.icon-left-1, .icon-left-2, .icon-left-3');
const rightIcons = document.querySelectorAll('.icon-right-1, .icon-right-2, .icon-right-3');

const iconScrollTimeline = gsap.timeline({
    scrollTrigger: {
        trigger: '.hero-container',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
    }
});

iconScrollTimeline
    .to(leftIcons, { xPercent: -200, opacity: 0 }, 0)
    .to(rightIcons, { xPercent: 200, opacity: 0 }, 0);


// 2. Content parallax
gsap.to('.hero-content', {
    scrollTrigger: {
        trigger: '.hero-container',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    },
    yPercent: -30,
    ease: 'none'
});

// 3. Grid zoom-out animation
gsap.from('.grid-background', {
    scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5
    },
    scale: 1.5,
    ease: 'none'
});


// --- SCROLL-TRIGGERED ANIMATION FOR SECTION HEADERS ---
const sections = [
    { selector: '#thumbnails-section .section-header > *', trigger: '#thumbnails-section' },
    { selector: '#shorts-section .section-header > *', trigger: '#shorts-section' },
    { selector: '#long-form-section .section-header > *', trigger: '#long-form-section' },
    { selector: '.contact-content > *', trigger: '.contact-section' }
];

sections.forEach(section => {
    gsap.from(section.selector, {
        scrollTrigger: {
            trigger: section.trigger,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.2
    });
});


// --- NEW: ANIMATE THE MAIN PORTFOLIO SECTION CARDS ---
gsap.utils.toArray('.portfolio-section').forEach(section => {
    gsap.from(section, {
        scrollTrigger: {
            trigger: section,
            start: 'top 80%', // When the top of the section is 80% from the top of the viewport
            toggleActions: 'play none none reverse', // Play on enter, reverse on scroll back up
        },
        opacity: 0,
        y: 100, // Slide up from 100px below
        duration: 1.2,
        ease: 'power3.out'
    });
});