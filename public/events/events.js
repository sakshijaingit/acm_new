const getImages = (base, count) => {
  let arr = [];
  for (let i = 1; i <= count; i++) {
    arr.push(base + "/" + i + ".jpg");
  }
  return arr;
};

const events = [
  {
    title: "Orientation Events",
    image: "/events/main/orientation.jpg",
    subEvents: [
      { title: "Orientation 1", images: getImages("/events/orientation/orientation1", 7) },
      { title: "Orientation 2", images: getImages("/events/orientation/orientation2", 7) }
    ]
  },
  {
    title: "Guest Lecture",
    image: "/events/main/lecture.jpg",
    subEvents: [
      { title: "Lecture", images: getImages("/events/lecture/lecture1", 4) }
    ]
  },
  {
    title: "Project Propel",
    image: "/events/main/propel.jpg",
    subEvents: [
      { title: "Main", images: getImages("/events/propel/main", 12) },
      { title: "Panel", images: getImages("/events/propel/panel", 4) }
    ]
  },
  {
    title: "Technoverse",
    image: "/events/main/technoverse.jpg",
    subEvents: [
      { title: "Tech 1", images: getImages("/events/technoverse/t1", 10) },
      { title: "Tech 2", images: getImages("/events/technoverse/t2", 8) }
    ]
  },
  {
    title: "DSA Sessions",
    image: "/events/main/dsa.jpg",
    subEvents: [
      { title: "Intro", images: getImages("/events/dsa/introductory", 9) },
      { title: "Session1", images: getImages("/events/dsa/session1", 9) }
    ]
  }
];

const timeline = document.getElementById("timeline");

events.forEach((event, index) => {
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <img src="${event.image}">
    <h3>${event.title}</h3>
    <button onclick="openModal(${index})">View Details</button>
  `;

  timeline.appendChild(card);
});

function openModal(index) {
  const event = events[index];
  document.getElementById("modalTitle").innerText = event.title;

  const body = document.getElementById("modalBody");
  body.innerHTML = "";

  event.subEvents.forEach((sub, i) => {
    const div = document.createElement("div");

    div.innerHTML = `
      <h3>${sub.title}</h3>
      <div class="slider" id="slider-${index}-${i}">
        <button class="prev" onclick="prevSlide(${index}, ${i})">❮</button>
        <img src="${sub.images[0]}">
        <button class="next" onclick="nextSlide(${index}, ${i})">❯</button>
      </div>
    `;

    body.appendChild(div);

    sliders[`${index}-${i}`] = {
      images: sub.images,
      current: 0
    };
  });

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

let sliders = {};

function nextSlide(e, s) {
  let slider = sliders[`${e}-${s}`];
  slider.current = (slider.current + 1) % slider.images.length;
  updateSlide(e, s);
}

function prevSlide(e, s) {
  let slider = sliders[`${e}-${s}`];
  slider.current = (slider.current - 1 + slider.images.length) % slider.images.length;
  updateSlide(e, s);
}

function updateSlide(e, s) {
  let slider = sliders[`${e}-${s}`];
  const img = document.querySelector(`#slider-${e}-${s} img`);
  img.src = slider.images[slider.current];
}