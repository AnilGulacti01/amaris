const DRAG_POSE = '/assets/1000013631.png';

let pet = null;
let pointerId = null;
let parentRect = null;
let width = 0;
let height = 0;
let originLeft = 0;
let originTop = 0;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let pointerVelocityX = 0;
let angle = 0;
let angularVelocity = 0;
let lastPointerX = 0;
let lastPointerTime = 0;
let lastFrameTime = 0;
let previousPose = '';
let frame = 0;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const dragImage = new Image();
dragImage.decoding = 'async';
dragImage.src = DRAG_POSE;
dragImage.decode?.().catch(() => {});

function animatePet(time) {
  if (!pet) return;

  const dt = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.032) : 1 / 60;
  lastFrameTime = time;
  const follow = 1 - Math.exp(-52 * dt);
  currentX += (targetX - currentX) * follow;
  currentY += (targetY - currentY) * follow;

  const targetAngle = clamp(-pointerVelocityX * 0.05, -40, 40);
  angularVelocity += (targetAngle - angle) * 150 * dt;
  angularVelocity *= Math.exp(-16 * dt);
  angle += angularVelocity * dt;
  pointerVelocityX *= Math.exp(-11 * dt);

  pet.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${angle}deg)`;
  frame = requestAnimationFrame(animatePet);
}

function updatePointer(sample) {
  const now = sample.timeStamp || performance.now();
  const elapsed = Math.max(4, now - lastPointerTime);
  const rawVelocityX = ((sample.clientX - lastPointerX) / elapsed) * 1000;
  pointerVelocityX = pointerVelocityX * 0.18 + rawVelocityX * 0.82;
  lastPointerX = sample.clientX;
  lastPointerTime = now;

  const desiredLeft = clamp(sample.clientX - parentRect.left - width * 0.5, 0, parentRect.width - width);
  const desiredTop = clamp(sample.clientY - parentRect.top - height * 0.07, 0, parentRect.height - height);
  targetX = desiredLeft - originLeft;
  targetY = desiredTop - originTop;
}

document.addEventListener('pointerdown', event => {
  const element = event.target.closest?.('[data-aqua]');
  if (!element || pet) return;

  event.preventDefault();
  pet = element;
  pointerId = event.pointerId;

  const rect = pet.getBoundingClientRect();
  parentRect = pet.parentElement.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  originLeft = rect.left - parentRect.left;
  originTop = rect.top - parentRect.top;
  targetX = currentX = 0;
  targetY = currentY = 0;
  pointerVelocityX = 0;
  angle = 0;
  angularVelocity = 0;
  lastPointerX = event.clientX;
  lastPointerTime = event.timeStamp || performance.now();
  lastFrameTime = 0;

  pet.style.right = 'auto';
  pet.style.bottom = 'auto';
  pet.style.left = `${originLeft}px`;
  pet.style.top = `${originTop}px`;
  pet.style.transition = 'none';
  pet.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
  pet.classList.add('is-dragging');

  const image = pet.querySelector('img');
  if (image) {
    previousPose = image.getAttribute('src') || image.src;
    image.src = DRAG_POSE;
  }

  pet.setPointerCapture?.(pointerId);
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(animatePet);
});

document.addEventListener('pointermove', event => {
  if (!pet || event.pointerId !== pointerId) return;
  event.preventDefault();
  const samples = event.getCoalescedEvents?.() || [event];
  for (const sample of samples) updatePointer(sample);
}, { passive: false });

function releasePet(event) {
  if (!pet || event.pointerId !== pointerId) return;

  const releasedPet = pet;
  const finalLeft = clamp(originLeft + targetX, 0, parentRect.width - width);
  const finalTop = clamp(originTop + targetY, 0, parentRect.height - height);

  pet = null;
  pointerId = null;
  cancelAnimationFrame(frame);
  releasedPet.releasePointerCapture?.(event.pointerId);
  releasedPet.classList.remove('is-dragging');
  releasedPet.style.left = `${finalLeft}px`;
  releasedPet.style.top = `${finalTop}px`;
  releasedPet.style.transform = `translate3d(0, 0, 0) rotate(${angle}deg)`;
  releasedPet.style.transition = 'transform 120ms cubic-bezier(.2,.85,.3,1)';

  const image = releasedPet.querySelector('img');
  if (image && previousPose) image.src = previousPose;

  document.dispatchEvent(new CustomEvent('aqua-position', {
    detail: { left: finalLeft, top: finalTop }
  }));

  requestAnimationFrame(() => {
    releasedPet.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
  });
}

document.addEventListener('pointerup', releasePet);
document.addEventListener('pointercancel', releasePet);
