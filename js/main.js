// Demos of the apps. The page works without them.
(() => {
	const plural = (n) => `${n} ${n === 1 ? 'photo' : 'photos'}`;

	// Digital Picture Frame: a slideshow with a chosen time per photo
	const frame = document.querySelector('.frame');
	const controls = document.querySelector('#frame-controls');
	const speeds = [...controls.querySelectorAll('[data-seconds]')];
	const pause = controls.querySelector('.pause');
	const slides = [...frame.children];
	let current = 0;
	let seconds = 3;
	let timer = null;

	const next = () => {
		slides[current].classList.remove('on');
		current = (current + 1) % slides.length;
		slides[current].classList.add('on');
	};
	const play = () => {
		clearInterval(timer);
		timer = setInterval(next, seconds * 1000);
		pause.textContent = 'Pause';
	};
	const stop = () => {
		clearInterval(timer);
		timer = null;
		pause.textContent = 'Play';
	};

	speeds.forEach((button) => button.addEventListener('click', () => {
		seconds = Number(button.dataset.seconds);
		speeds.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
		play();
	}));
	pause.addEventListener('click', () => (timer ? stop() : play()));
	controls.hidden = false;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		stop();
	} else {
		play();
	}

	// Mass Delete: tick photos, then delete the ticked ones
	const tiles = [...document.querySelectorAll('.tile')];
	const status = document.querySelector('#delete-status');
	const button = document.querySelector('#delete-button');
	const isTicked = (tile) => tile.getAttribute('aria-pressed') === 'true';
	const isGone = (tile) => tile.classList.contains('gone');

	const update = () => {
		const ticked = tiles.filter(isTicked).length;
		const left = tiles.filter((tile) => !isGone(tile)).length;
		const hasDeleted = left < tiles.length;
		button.textContent = !ticked && hasDeleted ? 'Start over' : 'Delete';
		button.disabled = !ticked && !hasDeleted;
		if (ticked) {
			status.textContent = `${plural(ticked)} ticked`;
		} else if (hasDeleted) {
			status.textContent = left ? `Deleted. ${plural(left)} left.` : 'All deleted.';
		} else {
			status.textContent = 'Tick the photos you don’t need.';
		}
	};

	tiles.forEach((tile) => {
		tile.disabled = false;
		tile.addEventListener('click', () => {
			tile.setAttribute('aria-pressed', String(!isTicked(tile)));
			update();
		});
	});
	button.addEventListener('click', () => {
		const ticked = tiles.filter(isTicked);
		if (ticked.length) {
			ticked.forEach((tile) => {
				tile.classList.add('gone');
				tile.setAttribute('aria-pressed', 'false');
			});
		} else {
			tiles.forEach((tile) => tile.classList.remove('gone'));
		}
		update();
	});
	document.querySelector('#delete-controls').hidden = false;
	update();

	// Repo Tickets: press a ticket to move it to the next column
	const lanes = [...document.querySelectorAll('.lane')];
	const boardStatus = document.querySelector('#board-status');
	document.querySelectorAll('.ticket').forEach((ticket) => {
		ticket.disabled = false;
		ticket.addEventListener('click', () => {
			const lane = lanes[(lanes.indexOf(ticket.parentElement) + 1) % lanes.length];
			lane.append(ticket);
			ticket.focus({ preventScroll: true });
			boardStatus.textContent = `${ticket.querySelector('small').textContent} moved to ${lane.getAttribute('aria-label')}.`;
		});
	});
	document.querySelector('#board-controls').hidden = false;
})();
