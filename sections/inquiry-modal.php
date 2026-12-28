<?php defined('APP_ROOT') || exit; ?>
  <div class="modal-backdrop" id="modalBackdrop">
    <div class="modal-card" id="modalCard" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-icon"><svg viewBox="0 0 24 24"><polygon id="modalShape" points="12 2 22 8.5 18 21 6 21 2 8.5" /></svg></div>
      <div class="modal-title"    id="modalTitle">Library Name</div>
      <div class="modal-subtitle" id="modalSubtitle">Category</div>
      <div class="modal-desc"     id="modalDesc">Description here.</div>

      <form id="contactForm" autocomplete="off">
        <input type="hidden" id="itemId" name="item_id" value="" />
        <label class="form-label" for="email">Email</label>
        <input class="form-input" type="email" id="email" name="email" placeholder="you@example.com" required />
        <label class="form-label" for="name">Name (optional)</label>
        <input class="form-input" type="text" id="name" name="name" placeholder="Your name" maxlength="120" />
        <label class="form-label" for="message">Message</label>
        <textarea class="form-textarea" id="message" name="message" placeholder="Write your message..." required></textarea>
        <div class="modal-actions">
          <button type="button" class="modal-close" id="modalClose">Close</button>
          <button type="submit" class="modal-send" id="modalSend">Send</button>
        </div>
        <div class="form-status" id="formStatus" aria-live="polite"></div>
      </form>
    </div>
  </div>
