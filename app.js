(() => {
  const a = window.ATHLETE || {};
  const $ = (id) => document.getElementById(id);
  const safe = (value, fallback = "") => value || fallback;

  const athleteName = safe(a.name, "Atleta");
  const profileTitle = `${athleteName} | Perfil do Atleta`;
  const profileDescription = safe(
    a.bio,
    "Conheça o perfil esportivo do atleta.",
  );
  document.title = profileTitle;
  const setMeta = (selector, attribute, value) => {
    const meta = document.querySelector(selector);
    if (meta) meta.setAttribute(attribute, value);
  };
  setMeta(
    'meta[name="description"]',
    "content",
    `Perfil esportivo de ${athleteName}. Currículo, características, conquistas, fotos e vídeos.`,
  );
  setMeta('meta[property="og:title"]', "content", profileTitle);
  setMeta('meta[property="og:description"]', "content", profileDescription);
  setMeta('meta[name="twitter:title"]', "content", profileTitle);
  setMeta('meta[name="twitter:description"]', "content", profileDescription);
  setMeta(
    'meta[property="og:image:alt"]',
    "content",
    `Foto de perfil de ${athleteName}`,
  );

  const shareImage = safe(a.shareImage, a.portraitImage, "");
  if (shareImage) {
    const absoluteImageUrl = /^https?:\/\//i.test(shareImage)
      ? shareImage
      : /^https?:\/\//i.test(location.href)
        ? new URL(shareImage, location.href).href
        : shareImage;
    setMeta('meta[property="og:image"]', "content", absoluteImageUrl);
    setMeta(
      'meta[property="og:image:secure_url"]',
      "content",
      absoluteImageUrl,
    );
    setMeta('meta[name="twitter:image"]', "content", absoluteImageUrl);
  }
  if (/^https?:\/\//i.test(location.href)) {
    setMeta('meta[property="og:url"]', "content", location.href);
  } else {
    setMeta('meta[property="og:url"]', "content", "");
  }
  $("athleteName").textContent = safe(a.name, "NOME DO ATLETA").toUpperCase();
  $("athleteRole").innerHTML =
    `${safe(a.role, "Atleta").toUpperCase()} <i>•</i> ${safe(a.sport, "").toUpperCase()}`;
  $("overallScore").textContent = safe(a.overall, "—");
  $("updatedLabel").textContent = safe(a.updated, "PERFIL");
  $("portraitName").textContent = safe(a.name, "ATLETA").toUpperCase();
  $("portraitPosition").textContent =
    `${safe(a.role, "ATLETA").toUpperCase()} • ${safe(a.shirtNumber, "—")}`;
  $("year").textContent = new Date().getFullYear();
  $("contactButton").href = safe(a.instagram, "#");
  $("allPhotosLink").href = safe(a.allPhotosUrl, "#");
  if (!a.allPhotosUrl)
    $("allPhotosLink").addEventListener("click", (e) => {
      e.preventDefault();
      showToast("Adicione o link da galeria em data.js");
    });

  if (a.heroImage)
    $("heroPhoto").style.backgroundImage =
      `linear-gradient(90deg, #10172022, #101720cc), url("${a.heroImage}")`;
  if (a.heroImage) $("heroPhoto").style.backgroundSize = "cover";
  if (a.portraitImage) {
    $("portrait").innerHTML =
      `<img src="${a.portraitImage}" alt="Foto de ${safe(a.name, "atleta")}">`;
    $("portrait").classList.add("has-image");
  }

  const facts = [
    ["NOME", a.fullName],
    ["IDADE", a.age],
    ["ANO DE NASCIMENTO", a.birthYear],
    ["ALTURA / PESO", [a.height, a.weight].filter(Boolean).join(" • ")],
    ["PÉ DOMINANTE", a.dominantFoot],
    ["POSIÇÃO", a.role],
    ["CLUBE ATUAL", a.club],
    ["LOCAL DE RESIDÊNCIA", a.location],
    ["NACIONALIDADE", a.nationality],
  ].filter((x) => x[1]);
  $("quickFacts").innerHTML = facts
    .map(
      ([label, value]) =>
        `<div class="fact"><span class="fact-mark">◆</span><span><b>${label}:</b> ${value}</span></div>`,
    )
    .join("");
  $("strengthTags").innerHTML = (a.strengths || [])
    .map((s) => `<span class="tag">${s}</span>`)
    .join("");

  const attrs = a.attributes || [];
  renderRadar(attrs);
  document.querySelectorAll("[data-radar-series]").forEach((button) =>
    button.addEventListener("click", () => {
      const series = button.dataset.radarSeries;
      const visible = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(visible));
      button
        .closest(".radar-panel")
        .querySelectorAll(`.radar-series-${series}`)
        .forEach((shape) => {
          shape.classList.toggle("is-hidden", !visible);
        });
    }),
  );
  $("attributeBars").innerHTML = attrs
    .map((item) => {
      const value = clamp(item.value);
      return `<div class="attribute-row"><span class="attribute-name">${item.name}</span><div class="bar-track"><div class="bar-fill" style="width:${value}%"></div></div><span class="attribute-value">${value}</span></div>`;
    })
    .join("");

  const career = a.career || [];
  const getCareerStartYear = (item) => {
    const match = String(item.period || "").match(/\b(?:19|20)\d{2}\b/);
    return match ? Number(match[0]) : 0;
  };
  const orderedCareer = career
    .map((item, index) => ({ item, index }))
    .sort(
      (left, right) =>
        getCareerStartYear(right.item) - getCareerStartYear(left.item) ||
        left.index - right.index,
    );
  $("careerTimeline").innerHTML = orderedCareer
    .map(({ item }) => {
      const details = [item.category, item.modality]
        .filter(Boolean)
        .join(" • ");
      const coaches = Array.isArray(item.coach)
        ? item.coach
        : item.coach
          ? [item.coach]
          : [];
      const coachProfiles = coaches
        .filter((coach) => coach.name && coach.image && coach.instagram)
        .map(
          (coach) =>
            `<div class="career-coach"><span class="mini-label">PROFESSOR</span><a class="coach-photo-link" href="${coach.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Visitar Instagram de ${coach.name}"><img src="${coach.image}" alt=""></a><strong>${coach.name}</strong></div>`,
        )
        .join("");
      return `<div class="timeline-item"><span class="timeline-period">${item.period}</span><div class="timeline-club">${item.logo ? `<img src="${item.logo}" alt="" aria-hidden="true" loading="lazy">` : ""}<strong>${item.club}</strong></div><small>${details}</small>${coachProfiles ? `<div class="career-coaches">${coachProfiles}</div>` : ""}</div>`;
    })
    .join("");
  $("careerTimeline")
    .querySelectorAll(".career-coach img")
    .forEach((image) => {
      image.addEventListener(
        "error",
        () => {
          const profile = image.closest(".career-coach");
          const profiles = profile.closest(".career-coaches");
          profile.remove();
          if (!profiles.querySelector(".career-coach")) profiles.remove();
        },
        { once: true },
      );
    });
  const achievements = a.achievements || [];
  const getAchievementYear = (item) => {
    const match = String(item.detail || "").match(/\b(?:19|20)\d{2}\b/);
    return match ? Number(match[0]) : 0;
  };
  const orderedAchievements = achievements
    .map((item, index) => ({ item, index }))
    .sort(
      (left, right) =>
        getAchievementYear(right.item) - getAchievementYear(left.item) ||
        left.index - right.index,
    );
  const achievementGroups = orderedAchievements.reduce((groups, entry) => {
    const year = getAchievementYear(entry.item);
    const label = year ? String(year) : "Sem ano";
    let group = groups.find((item) => item.label === label);
    if (!group) {
      group = { label, entries: [] };
      groups.push(group);
    }
    group.entries.push(entry);
    return groups;
  }, []);
  $("achievements").innerHTML = achievementGroups
    .map(({ label, entries }, groupIndex) => `
      <details class="achievement-year-group"${groupIndex === 0 ? " open" : ""}>
        <summary class="achievement-year-heading">
          <span>${label}</span>
          <span class="achievement-year-count">${entries.length} ${entries.length === 1 ? "conquista" : "conquistas"}</span>
        </summary>
        <div class="achievement-year-items">
          ${entries
            .map(({ item, index }) => {
              const image = typeof item.image === "string" ? item.image.trim() : "";
              return `<div class="achievement"><span class="achievement-star">★</span><div class="achievement-content"><strong>${item.title}</strong><small>${item.detail || ""}</small></div>${
                image
                  ? `<button class="achievement-proof" type="button" data-index="${index}" aria-label="Ampliar comprovante de ${item.title}"><img src="${image}" alt="" loading="lazy"><span>Ver foto</span></button>`
                  : ""
              }</div>`;
            })
            .join("")}
        </div>
      </details>
    `)
    .join("");
  $("achievements")
    .querySelectorAll(".achievement-proof img")
    .forEach((image) => {
      image.addEventListener(
        "error",
        () => image.closest(".achievement-proof").remove(),
        { once: true },
      );
    });
  $("achievements").addEventListener("click", (e) => {
    const button = e.target.closest(".achievement-proof");
    if (!button) return;
    const item = achievements[Number(button.dataset.index)];
    const image = button.querySelector("img");
    if (!item || !image || !image.complete || !image.naturalWidth) return;
    openImageLightbox(
      image.src,
      `${item.title}${item.detail ? ` — ${item.detail}` : ""}`,
    );
  });
  const competitions = a.competitions || [];
  $("competitionGrid").innerHTML = competitions.length
    ? competitions
        .map((competition) => {
          const details = [competition.category, competition.modality]
            .filter(Boolean)
            .join(" • ");
          return `<article class="competition-card"><div class="competition-card-heading"><h3>${competition.name}</h3><span class="competition-status" aria-label="Competição ativa"><span aria-hidden="true"></span>ATIVA</span></div>${details ? `<p>${details}</p>` : ""}</article>`;
        })
        .join("")
    : `<p class="empty-competitions">Nenhuma competição informada no momento.</p>`;

  const gallery = a.gallery || [];
  let currentPhoto = 0;
  $("galleryGrid").innerHTML = gallery
    .map(
      (item, i) =>
        `<button class="gallery-item" type="button" data-index="${i}" aria-label="Abrir foto: ${item.caption || "Atleta"}">${
          item.image
            ? `<img src="${item.image}" alt="${item.caption || "Foto do atleta"}" loading="lazy">`
            : `<div class="gallery-placeholder">PA<span>${safe(a.name, "ATLETA")
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}</span></div>`
        }<span>${item.caption || "Foto do atleta"}</span></button>`,
    )
    .join("");
  $("galleryGrid").addEventListener("click", (e) => {
    const btn = e.target.closest(".gallery-item");
    if (!btn) return;
    currentPhoto = Number(btn.dataset.index);
    openLightbox();
  });
  function openLightbox() {
    const item = gallery[currentPhoto];
    if (!item || !item.image) {
      showToast("Adicione a URL desta foto em data.js");
      return;
    }
    openImageLightbox(item.image, item.caption || "", true);
  }
  function openImageLightbox(image, caption, navigable = false) {
    $("lightboxImage").src = image;
    $("lightboxImage").alt = caption || "Foto do atleta";
    $("lightboxCaption").textContent = caption;
    $("lightboxPrev").hidden = !navigable;
    $("lightboxNext").hidden = !navigable;
    $("lightbox").classList.add("open");
    $("lightbox").setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    $("lightbox").classList.remove("open");
    $("lightbox").setAttribute("aria-hidden", "true");
  }
  $("lightboxClose").addEventListener("click", closeLightbox);
  $("lightbox").addEventListener("click", (e) => {
    if (e.target === $("lightbox")) closeLightbox();
  });
  $("lightboxPrev").addEventListener("click", () => {
    currentPhoto = (currentPhoto - 1 + gallery.length) % gallery.length;
    openLightbox();
  });
  $("lightboxNext").addEventListener("click", () => {
    currentPhoto = (currentPhoto + 1) % gallery.length;
    openLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  const videos = a.videos || [];
  function getYouTubeVideoId(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.replace(/^www\./, "");
      if (host === "youtu.be")
        return validVideoId(url.pathname.slice(1).split("/")[0]);
      if (
        host !== "youtube.com" &&
        host !== "m.youtube.com" &&
        host !== "youtube-nocookie.com"
      )
        return "";
      const parts = url.pathname.split("/").filter(Boolean);
      const id =
        parts[0] === "watch"
          ? url.searchParams.get("v")
          : parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live"
            ? parts[1]
            : "";
      return validVideoId(id);
    } catch {
      return "";
    }
  }
  function validVideoId(value) {
    return typeof value === "string" && /^[\w-]{11}$/.test(value) ? value : "";
  }
  function getVideoYear(video) {
    const match = String(video.date || "").match(/\b(?:19|20)\d{2}\b/);
    return match ? match[0] : "Sem data";
  }
  function getVideoDurationSeconds(duration) {
    const parts = String(duration || "")
      .trim()
      .replace(/^:/, "")
      .split(":");
    if (
      parts.length < 2 ||
      parts.length > 3 ||
      parts.some((part) => !/^\d+$/.test(part))
    ) {
      return 0;
    }
    const values = parts.map(Number);
    const seconds = values.pop();
    const minutes = values.pop();
    const hours = values.length ? values[0] : 0;
    if (seconds >= 60 || (minutes >= 60 && parts.length === 3)) return 0;
    return hours * 3600 + minutes * 60 + seconds;
  }
  function formatApproximateDuration(seconds) {
    if (!seconds) return "duração não informada";
    const totalMinutes = Math.max(1, Math.round(seconds / 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const formatted = hours
      ? `${hours} h${minutes ? ` ${minutes} min` : ""}`
      : `${totalMinutes} min`;
    return `aprox. ${formatted} de conteúdo`;
  }
  const categories = [
    "Todos",
    ...new Set(videos.map((v) => v.category).filter(Boolean)),
  ];
  let activeCategory =
    categories.find((category) => category.toLowerCase().includes("futsal")) ||
    "Todos";
  $("videoFilters").innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="filter-btn ${cat === activeCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`,
    )
    .join("");
  $("videoFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeCategory = btn.dataset.category;
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderVideos();
  });
  function renderVideos() {
    const filtered = videos
      .filter(
        (v) => activeCategory === "Todos" || v.category === activeCategory,
      )
      .map((video, index) => ({ video, index, year: getVideoYear(video) }))
      .sort((a, b) => {
        if (a.year !== b.year) {
          if (a.year === "Sem data") return 1;
          if (b.year === "Sem data") return -1;
          return Number(b.year) - Number(a.year);
        }
        const aDate = Date.parse(a.video.date);
        const bDate = Date.parse(b.video.date);
        return (
          (Number.isNaN(bDate) ? 0 : bDate) -
            (Number.isNaN(aDate) ? 0 : aDate) || a.index - b.index
        );
      });
    $("videoCount").textContent =
      `${filtered.length} ${filtered.length === 1 ? "VÍDEO" : "VÍDEOS"}`;
    const yearGroups = filtered.reduce((groups, item) => {
      const currentGroup = groups[groups.length - 1];
      if (!currentGroup || currentGroup.year !== item.year) {
        groups.push({ year: item.year, videos: [] });
      }
      groups[groups.length - 1].videos.push(item);
      return groups;
    }, []);
    $("videoGrid").innerHTML = filtered.length
      ? yearGroups
          .map(({ year, videos: yearVideos }) => {
            const totalDuration = yearVideos.reduce(
              (total, { video }) =>
                total + getVideoDurationSeconds(video.duration),
              0,
            );
            return `
      <details class="video-year-group">
        <summary class="video-year-heading"><span>${year}</span><span class="video-year-count">${yearVideos.length} ${yearVideos.length === 1 ? "vídeo" : "vídeos"} - ${formatApproximateDuration(totalDuration)}</span></summary>
        <div class="video-year-videos">
          ${yearVideos
            .map(({ video: v }) => {
              const videoId = getYouTubeVideoId(v.url);
              return `
      <article class="video-card">
        <button class="video-thumb" type="button" ${videoId ? `data-video-id="${videoId}"` : "disabled"} aria-label="${videoId ? `Reproduzir: ${v.title}` : `Vídeo em breve: ${v.title}`}">
          ${v.thumbnail ? `<img class="video-thumbnail" src="${v.thumbnail}" alt="" loading="lazy">` : videoId ? `<img class="video-thumbnail" src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="" loading="lazy">` : ""}
          <span class="video-type">${v.category || "VÍDEO"}</span>${videoId ? `<span class="play" aria-hidden="true">▶</span>` : `<span class="video-coming-soon">Em breve</span>`}<span class="video-duration">${v.duration || ""}</span>
        </button>
        <div class="video-details"><div><strong>${v.title}</strong><small>${v.date || ""}</small></div>${videoId ? `<button class="video-open" type="button" data-video-id="${videoId}">Assistir ▶</button>` : ""}</div>
      </article>`;
            })
            .join("")}
        </div>
      </details>`;
          })
          .join("")
      : `<div class="empty-videos">Nenhum vídeo cadastrado nesta categoria.</div>`;
    $("videoGrid")
      .querySelectorAll("[data-video-id]")
      .forEach((button) =>
        button.addEventListener("click", () => {
          const card = button.closest(".video-card");
          const videoId = button.dataset.videoId;
          if (!videoId) {
            showToast("Adicione uma URL válida do YouTube em data.js");
            return;
          }
          const thumbnail = card.querySelector(".video-thumb");
          if (!thumbnail) return;
          const player = document.createElement("iframe");
          player.className = "video-player";
          player.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
          player.title = `Reprodutor de vídeo: ${card.querySelector(".video-details strong").textContent}`;
          player.allow =
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
          player.referrerPolicy = "strict-origin-when-cross-origin";
          player.allowFullscreen = true;
          thumbnail.replaceWith(player);
          const playLink = card.querySelector(".video-open");
          if (playLink) playLink.remove();
        }),
      );
  }
  renderVideos();

  $("shareButton").addEventListener("click", async () => {
    const shareData = {
      title: document.title,
      text: `Confira o perfil esportivo de ${safe(a.name, "atleta")}.`,
      url: location.href,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        showToast("Link do perfil copiado!");
      } else showToast("Copie o endereço desta página para compartilhar.");
    } catch (err) {
      if (err.name !== "AbortError")
        showToast("Não foi possível compartilhar agora.");
    }
  });

  function renderRadar(items) {
    const svg = $("radarChart"),
      cx = 210,
      cy = 164,
      radius = 112;
    if (!items.length) return;
    const groupsFor = (item) =>
      Array.isArray(item.groups) ? item.groups : [item.group || "attack"];
    const axes = items.map((item, index) => ({
      item,
      index,
      groups: groupsFor(item),
    }));
    const groupOrder = { attack: 0, defense: 1 };
    axes.sort((a, b) => {
      const aGroup = a.groups.length > 1 ? 2 : (groupOrder[a.groups[0]] ?? 0);
      const bGroup = b.groups.length > 1 ? 2 : (groupOrder[b.groups[0]] ?? 0);
      return aGroup - bGroup || a.index - b.index;
    });
    const n = axes.length;
    const point = (i, scale) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [
        cx + Math.cos(angle) * radius * scale,
        cy + Math.sin(angle) * radius * scale,
      ];
    };
    let markup = "";
    [0.25, 0.5, 0.75, 1].forEach((scale) => {
      const pts = axes.map((_, i) => point(i, scale).join(",")).join(" ");
      markup += `<polygon points="${pts}" fill="none" stroke="#d5dde3" stroke-width="1"/>`;
    });
    axes.forEach(({ item }, i) => {
      const [x, y] = point(i, 1);
      markup += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d5dde3" stroke-width="1"/>`;
    });
    [
      { name: "attack", color: "#1c49ab" },
      { name: "defense", color: "#db2e2e" },
    ].forEach((series) => {
      let seriesAxes = axes.filter((axis) => axis.groups.includes(series.name));
      const sharedAxes = seriesAxes.filter((axis) => axis.groups.length > 1);
      const exclusiveAxes = seriesAxes.filter(
        (axis) => axis.groups.length === 1,
      );
      seriesAxes =
        series.name === "attack"
          ? [...sharedAxes, ...exclusiveAxes]
          : [...exclusiveAxes, ...sharedAxes];
      if (!seriesAxes.length) return;
      const values = seriesAxes.map((axis) =>
        point(axes.indexOf(axis), clamp(axis.item.value) / 100).join(","),
      );
      markup += `<polygon class="radar-series-${series.name}" points="${cx},${cy} ${values.join(" ")}" fill="${series.color}" fill-opacity=".2" stroke="${series.color}" stroke-width="2.5"/>`;
      seriesAxes.forEach((axis) => {
        const [x, y] = point(axes.indexOf(axis), clamp(axis.item.value) / 100);
        markup += `<circle class="radar-series-${series.name}" cx="${x}" cy="${y}" r="3.5" fill="${series.color}"/>`;
      });
    });
    [25, 50, 75, 100].forEach((value) => {
      const y = cy - (radius * value) / 100;
      markup += `<text x="${cx + 5}" y="${y}" fill="#667580" stroke="#fff" stroke-width="3" paint-order="stroke" font-size="9" font-weight="700" text-anchor="start" dominant-baseline="middle">${value}</text>`;
    });
    axes.forEach(({ item }, i) => {
      const [x, y] = point(i, 1.22);
      const anchor = x < cx - 8 ? "end" : x > cx + 8 ? "start" : "middle";
      markup += `<text x="${x}" y="${y}" fill="#667580" font-size="10" text-anchor="${anchor}" dominant-baseline="middle">${item.name}</text>`;
    });
    svg.innerHTML = markup;
  }
  function clamp(v) {
    return Math.max(0, Math.min(100, Number(v) || 0));
  }
  let toastTimer;
  function showToast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }
})();
