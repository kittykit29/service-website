// Home page interactions: mobile nav, scroll shadow, smooth scrolling

document.addEventListener('DOMContentLoaded', () => {
	const header = document.querySelector('header');
	const navToggleButton = document.querySelector('.nav-toggle');
	const navLinks = document.querySelector('.nav-links');

	// Mobile nav toggle
	if (navToggleButton && navLinks) {
		navToggleButton.addEventListener('click', () => {
			navLinks.classList.toggle('open');
			navToggleButton.setAttribute('aria-expanded', String(isOpen));
		});

		// Close menu when a link is clicked (for in-page links)
		navLinks.addEventListener('click', (e) => {
			if (e.target.closest('a')) {
				navLinks.classList.remove('open');
				navToggleButton.setAttribute('aria-expanded', 'false');
			}
		});
	}
	// Header shadow on scroll
	const applyHeaderShadow = () => {
		if (window.scrollY > 2) {
			header && header.classList.add('header-shadow');
		} else {
			header && header.classList.remove('header-shadow');
		}
	};
	applyHeaderShadow();
	window.addEventListener('scroll', applyHeaderShadow, { passive: true });

	// Smooth scrolling for internal anchors
	document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
		anchor.addEventListener('click', (e) => {
			const href = anchor.getAttribute('href');
			if (!href || href === '#') return;
			const target = document.querySelector(href);
			if (target) {
				e.preventDefault();
				target.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		});
	});
});