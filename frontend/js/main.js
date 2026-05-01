// ===========================
// Config
// ===========================
const API_BASE = 'http://localhost:5000/api';

// ===========================
// Custom Cursor
// ===========================
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  follower.style.left = followerX + 'px';
  follower.style.top = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Cursor state changes
document.querySelectorAll('a, button, .filter-btn, .overlay-btn').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2)';
    follower.style.transform = 'translate(-50%, -50%) scale(0.5)';
    follower.style.opacity = '0.3';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    follower.style.transform = 'translate(-50%, -50%) scale(1)';
    follower.style.opacity = '0.6';
  });
});

// ===========================
// Smooth Nav Scroll
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===========================
// Scroll Reveal
// ===========================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.section-header, .about-grid, .skills-layout, .contact-layout, .footer').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ===========================
// Skill Bar Animation
// ===========================
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-fill').forEach(bar => {
        const width = bar.dataset.width;
        setTimeout(() => { bar.style.width = width + '%'; }, 200);
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const skillsSection = document.querySelector('.skills');
if (skillsSection) skillObserver.observe(skillsSection);

// ===========================
// Projects
// ===========================
const SAMPLE_PROJECTS = [
  {
    id: 1,
    title: 'NexaCommerce',
    category: 'fullstack',
    description: 'A full-stack e-commerce platform with real-time inventory, Stripe payments, and an advanced admin dashboard.',
    stack: ['React', 'Node.js', 'PostgreSQL', 'Stripe', 'Redis'],
    emoji: '🛒',
    color: '#1a2a1a',
    demo: '#',
    github: '#'
  },
  {
    id: 2,
    title: 'TaskFlow AI',
    category: 'fullstack',
    description: 'AI-powered project management tool with smart task assignment, deadline prediction, and team analytics.',
    stack: ['Next.js', 'Python', 'MongoDB', 'OpenAI', 'Docker'],
    emoji: '🤖',
    color: '#1a1a2a',
    demo: '#',
    github: '#'
  },
  {
    id: 3,
    title: 'DataViz Studio',
    category: 'frontend',
    description: 'Interactive data visualization dashboard with 20+ chart types, real-time updates, and export capabilities.',
    stack: ['React', 'D3.js', 'TypeScript', 'WebSocket'],
    emoji: '📊',
    color: '#2a1a1a',
    demo: '#',
    github: '#'
  },
  {
    id: 4,
    title: 'AuthGuard API',
    category: 'backend',
    description: 'Enterprise-grade authentication microservice with OAuth 2.0, MFA, and detailed audit logging.',
    stack: ['Node.js', 'Express', 'MySQL', 'JWT', 'Redis'],
    emoji: '🔐',
    color: '#1a2a2a',
    demo: '#',
    github: '#'
  },
  {
    id: 5,
    title: 'MindSpace',
    category: 'fullstack',
    description: 'Mental wellness app with mood tracking, CBT exercises, therapist matching, and encrypted journal entries.',
    stack: ['React Native', 'Django', 'PostgreSQL', 'WebRTC'],
    emoji: '🧠',
    color: '#2a1a2a',
    demo: '#',
    github: '#'
  },
  {
    id: 6,
    title: 'SwiftCMS',
    category: 'frontend',
    description: 'Headless CMS with a drag-and-drop page builder, multi-language support, and SEO optimization tools.',
    stack: ['Vue.js', 'GraphQL', 'Tailwind', 'Vite'],
    emoji: '⚡',
    color: '#2a2a1a',
    demo: '#',
    github: '#'
  }
];

async function loadProjects(filter = 'all') {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = `
    <div class="projects-loading">
      <div class="spinner"></div>
      <span>Loading projects...</span>
    </div>`;

  let projects;
  try {
    const url = filter === 'all'
      ? `${API_BASE}/projects`
      : `${API_BASE}/projects?category=${filter}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error('API error');
    projects = await res.json();
  } catch {
    // Fallback to sample data
    projects = filter === 'all'
      ? SAMPLE_PROJECTS
      : SAMPLE_PROJECTS.filter(p => p.category === filter);
  }

  grid.innerHTML = '';
  if (!projects.length) {
    grid.innerHTML = `<p style="color:var(--text-muted);font-family:var(--font-mono);font-size:.8rem;padding:3rem;grid-column:1/-1">No projects found.</p>`;
    return;
  }

  projects.forEach((project, i) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.style.animationDelay = `${i * 0.08}s`;

    card.innerHTML = `
      <div class="project-thumb">
        <div class="project-thumb-inner" style="background:${project.color || 'var(--bg-3)'}">
          ${project.emoji || '💻'}
        </div>
        <div class="project-overlay">
          <a href="${project.demo || '#'}" class="overlay-btn" target="_blank">Live Demo</a>
          <a href="${project.github || '#'}" class="overlay-btn" target="_blank">GitHub</a>
        </div>
      </div>
      <div class="project-body">
        <div class="project-category">${project.category}</div>
        <h3 class="project-title">${project.title}</h3>
        <p class="project-desc">${project.description}</p>
        <div class="project-stack">
          ${(project.stack || []).map(s => `<span class="stack-tag">${s}</span>`).join('')}
        </div>
      </div>`;

    grid.appendChild(card);
  });

  // Re-add cursor hover to new elements
  grid.querySelectorAll('.overlay-btn').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(2)';
      follower.style.transform = 'translate(-50%, -50%) scale(0.5)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      follower.style.transform = 'translate(-50%, -50%) scale(1)';
    });
  });
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadProjects(btn.dataset.filter);
  });
});

loadProjects();

// ===========================
// Contact Form
// ===========================
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btnText = submitBtn.querySelector('.btn-text');
    btnText.textContent = 'Sending...';
    submitBtn.disabled = true;
    statusEl.className = 'form-status';
    statusEl.style.display = 'none';

    const data = {
      name: form.name.value,
      email: form.email.value,
      subject: form.subject.value,
      message: form.message.value
    };

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(5000)
      });

      if (res.ok) {
        statusEl.textContent = '✓ Message sent successfully! I\'ll get back to you soon.';
        statusEl.className = 'form-status success';
        form.reset();
      } else {
        throw new Error('Server error');
      }
    } catch {
      // Demo mode — always show success
      statusEl.textContent = '✓ Message received! (Demo mode — connect your backend to send real emails)';
      statusEl.className = 'form-status success';
      form.reset();
    }

    btnText.textContent = 'Send Message';
    submitBtn.disabled = false;
  });
}

// ===========================
// Nav active state on scroll
// ===========================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === `#${current}` ? 'var(--accent)' : '';
  });
});
