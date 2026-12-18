document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".gallery-grid");
  const filters = document.querySelectorAll("[data-filter]");
  const dialog = document.querySelector(".lightbox");
  const image = dialog.querySelector(".lightbox-image");
  const counter = document.querySelector(".gallery-count");
  const original = dialog.querySelector(".lightbox-original");
  const categoryLabel = dialog.querySelector(".lightbox-category");
  const title = dialog.querySelector("h2");
  const caption = dialog.querySelector(".lightbox-caption");
  const contact = dialog.querySelector(".lightbox-contact");
  const close = dialog.querySelector(".lightbox-close");
  const email = document.querySelector("#gallery-email").getAttribute("href");
  let opener = null;

  function inquiry(art) {
    const subject = "Disponibilité du tableau : " + art.title;
    const message = "Bonjour,\r\n\r\nLe tableau « " + art.title + " » est-il disponible ?\r\n\r\nMerci.";
    return email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message);
  }

  function showArtwork(art, trigger) {
    opener = trigger;
    title.textContent = art.title;
    categoryLabel.textContent = art.category;
    caption.textContent = art.description;
    contact.href = inquiry(art);
    // The full-size photograph is only requested when its enlargement opens.
    image.alt = art.title;
    original.href = "gallery/" + art.file;
    image.src = original.href;
    dialog.showModal();
    close.focus();
  }

  function textElement(tag, value, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }

  function renderGallery(category = "all") {
    const fragment = document.createDocumentFragment();
    const selection = artworks.filter(art => category === "all" || art.category === category);
    counter.textContent = selection.length + (selection.length === 1 ? " œuvre" : " œuvres");
    selection.forEach(art => {
      const card = document.createElement("article");
      card.className = "art-card";
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "art-thumb";
      thumb.setAttribute("aria-label", "Agrandir " + art.title);
      const photo = document.createElement("img");
      photo.alt = "";
      photo.loading = "lazy";
      photo.decoding = "async";
      photo.src = "gallery/thumbs/" + art.file.replace(/\.jpg$/i, ".webp");
      thumb.append(photo);
      thumb.addEventListener("click", () => showArtwork(art, thumb));

      const info = document.createElement("div");
      info.className = "art-info";
      const link = textElement("a", "Demander la disponibilité", "art-contact");
      link.href = inquiry(art);
      link.setAttribute("aria-label", "Demander la disponibilité de " + art.title);
      info.append(textElement("p", art.category, "eyebrow art-category"), textElement("h3", art.title),
        textElement("p", art.description, "art-desc"), link);
      card.append(thumb, info);
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    filters.forEach(button => {
      const selected = button.dataset.filter === category;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  const featured = document.querySelector("[data-art-file]");
  const featureArt = artworks.find(art => art.file === featured.dataset.artFile);
  if (featureArt) featured.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showArtwork(featureArt, featured);
  });
  filters.forEach(button => button.addEventListener("click", () => renderGallery(button.dataset.filter)));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
    if (opener?.isConnected) opener.focus({preventScroll: true});
    opener = null;
  });
  renderGallery();
});
