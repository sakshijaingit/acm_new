// server.js - Express server setup
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/acm_events', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Event Schema
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true, enum: ['workshop', 'hackathon', 'tedtalk', 'meeting', 'orientation', 'other'] },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  description: { type: String, required: true },
  imageUrl: { type: String },
  images: { type: [String] },
  createdAt: { type: Date, default: Date.now }
});

const Event = mongoose.model('Event', eventSchema);

// Storage for multer
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5000000 }, // 5MB file size limit
  fileFilter: function(req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images only!');
    }
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// API Endpoints
// Get all events
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ startDate: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new event
app.post('/api/events', upload.array('images', 5), async (req, res) => {
    try {
      const event = new Event({
        title: req.body.title,
        type: req.body.type,
        startDate: req.body.startDate,
        endDate: req.body.endDate || null,
        description: req.body.description,
        // Store array of image paths
        images: req.files && req.files.length > 0 ? req.files.map(file => `/uploads/${file.filename}`) : [],
        // For backward compatibility with existing code
        imageUrl: req.files && req.files.length > 0 ? `/uploads/${req.files[0].filename}` : null
      });
      
      const newEvent = await event.save();
      res.status(201).json(newEvent);
    } catch (err) {
      console.error('Error creating event:', err);
      res.status(400).json({ message: err.message });
    }
  });
// Update event
app.put('/api/events/:id', upload.array('images', 5), async (req, res) => {
    try {
      const event = await Event.findById(req.params.id);
      if (!event) return res.status(404).json({ message: 'Event not found' });
      
      // Update fields if provided
      if (req.body.title) event.title = req.body.title;
      if (req.body.type) event.type = req.body.type;
      if (req.body.startDate) event.startDate = req.body.startDate;
      if (req.body.endDate) event.endDate = req.body.endDate;
      if (req.body.description) event.description = req.body.description;
      
      // Handle image uploads
      if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => `/uploads/${file.filename}`);
        event.images = event.images ? [...event.images, ...newImages] : newImages;
        
        // Update imageUrl for backward compatibility
        if (!event.imageUrl && newImages.length > 0) {
          event.imageUrl = newImages[0];
        }
      }
      
      // Handle image removal if specified
      if (req.body.imagesToRemove) {
        try {
          const imagesToRemove = JSON.parse(req.body.imagesToRemove);
          if (Array.isArray(imagesToRemove) && imagesToRemove.length > 0) {
            event.images = event.images.filter(img => !imagesToRemove.includes(img));
            
            // If we removed the main image, update imageUrl
            if (imagesToRemove.includes(event.imageUrl)) {
              event.imageUrl = event.images.length > 0 ? event.images[0] : null;
            }
          }
        } catch (jsonError) {
          console.error('Error parsing imagesToRemove JSON:', jsonError);
        }
      }
      
      const updatedEvent = await event.save();
      res.json(updatedEvent);
    } catch (err) {
      console.error('Error updating event:', err);
      res.status(400).json({ message: err.message });
    }
  });

// Delete event
app.delete('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Serve admin panel
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
const banner = document.querySelector(".marquee-wrapper")

function pauseBanner(){
    banner.style.animationPlayState = "paused"
}

function playBanner(){
    banner.style.animationPlayState = "running"
}
const events = [

{
title:"Orientation Events",
image:"events/main/orientation.jpg",
subEvents:[
{
title:"Orientation 1",
images:[
"events/orientation/orientation1/1.jpg",
"events/orientation/orientation1/2.jpg",
"events/orientation/orientation1/3.jpg"
]
},
{
title:"Orientation 2",
images:[
"events/orientation/orientation2/1.jpg",
"events/orientation/orientation2/2.jpg"
]
}
]
},

{
title:"Guest Lecture",
image:"events/main/lecture.jpg",
subEvents:[
{
title:"Guest Lecture",
images:[
"events/lecture/lecture1/1.jpg",
"events/lecture/lecture1/2.jpg"
]
}
]
},

{
title:"Project Propel",
image:"events/main/propel.jpg",
subEvents:[
{
title:"Project Propel",
images:[
"events/propel/main/1.jpg",
"events/propel/main/2.jpg"
]
}
]
},

{
title:"ACM Mentorship",
image:"events/main/mentorship.jpg",
subEvents:[
{
title:"Mentorship Session",
images:[
"events/mentor/mentor/1.jpg",
"events/mentor/mentor/2.jpg"
]
}
]
}

]

const timeline=document.getElementById("timeline")

events.forEach((event,index)=>{

timeline.innerHTML+=`
<div class="timeline-item">

<div class="timeline-dot"></div>

<div class="timeline-card">

<img src="${event.image}">

<h3>${event.title}</h3>

<button onclick="openEvent(${index})">View Details</button>

</div>

</div>
`

})

let currentEvent=0
let currentSlide=0

function openEvent(index){

currentEvent=index

const modal=document.getElementById("eventModal")
const container=document.getElementById("subEventsContainer")

document.getElementById("modalTitle").innerText=events[index].title

container.innerHTML=""

events[index].subEvents.forEach((sub,i)=>{

container.innerHTML+=`

<div class="sub-event">

<div>
<h3>${sub.title}</h3>
</div>

<div class="slider">

<button class="prev" onclick="prevSlide(${i})">❮</button>

<img id="slide-${i}" src="${sub.images[0]}">

<button class="next" onclick="nextSlide(${i})">❯</button>

</div>

</div>

`

})

modal.style.display="flex"

}

function closeModal(){
document.getElementById("eventModal").style.display="none"
}

function nextSlide(i){

const images=events[currentEvent].subEvents[i].images

currentSlide=(currentSlide+1)%images.length

document.getElementById(`slide-${i}`).src=images[currentSlide]

}

function prevSlide(i){

const images=events[currentEvent].subEvents[i].images

currentSlide=(currentSlide-1+images.length)%images.length

document.getElementById(`slide-${i}`).src=images[currentSlide]

}



















onst teamData: TeamCategory[] = [
  {
    id: "mentors",
    label: "Mentors",
    members: [
      { name: "Anshuman Shastri", role: "Chairperson", linkedin: "https://www.linkedin.com/in/anshuman-shastri-bb939a6b", image:"../../team-members/ANSHUMAN SHASTRI.jpeg" },
      { name: "Rajiv Singh", role: "Vice Chairperson", linkedin: "https://www.linkedin.com/in/jkrajivsingh", image:"../../team-members/RAJIV SINGH.jpeg" },
      { name: "Neelam Sharma", role: "Membership Chair", linkedin: "https://www.linkedin.com/in/neelam-sharma-67ab42331", image:"../../team-members/NEELAM SHARMA.jpeg" },
      { name: "Sonam Seth", role: "Web master", linkedin: "https://www.linkedin.com/in/dr-sonam-seth-203a5917", image:"../../team-members/SONAM SETH.png" },
    ],
  },
  {
    id: "core",
    label: "Core Team",
    members: [
      { name: "Anushka Gupta", role: "Chairperson", linkedin: "https://www.linkedin.com/in/anushkagupta05", github: "https://github.com/anushkaa29gupta", image:"../../team-members/ANUSHKA GUPTA.jpeg" },
      { name: "Saloni Dhakar", role: "Vice Chairperson", linkedin: "https://www.linkedin.com/in/saloni-dhakar-2976b72a1", github: "https://github.com/Salonidhkr", image:"../../team-members/SALONI DHAKAR.jpeg" },
      { name: "Mehak Shukla", role: "Membership Chair", linkedin: "https://www.linkedin.com/in/mehak-shukla-a1937a291", image:"../../team-members/MEHAK SHUKLA.jpeg" },
      { name: "Nancy Sagar", role: "Web master", linkedin: "https://www.linkedin.com/in/nancysagar610", github: "https://github.com/YancyNancy", image:"../../team-members/NANCY SAGAR.jpeg" },
      { name: "Kirti Raj Singh", role: "Treasurer", linkedin: "http://linkedin.com/in/singhkirtiraj", github: "http://github.com/singhkirtiraj", image:"../../team-members/KIRTI RAJ SINGH.png" },
      { name: "Saanvi Tiwari", role: "Secretary", linkedin: "https://www.linkedin.com/in/saanvi-tiwari-10baa736a", github: "https://github.com/saanvitiwari04", image:"../../team-members/SAANVI TIWARI.jpg" },
    ],
  },
  {
    id: "technical",
    label: "Technical Team",
    members: [
      { name: "Nancy Sagar", role: "Web master", linkedin: "https://www.linkedin.com/in/nancysagar610", github: "https://github.com/YancyNancy", image:"../../team-members/NANCY SAGAR.jpeg" },
      { name: "Sansita Jain", role: "Team Member", linkedin: "https://www.linkedin.com/in/sansita0704", github: "https://github.com/sansita0704", image:"../../team-members/SANSITA JAIN.jpeg" },
      { name: "Sakshi Jain", role: "Team Member", linkedin: "https://www.linkedin.com/in/sakshi-jain-a12b4431b", github: "https://github.com/sakshijaingit", image:"../../team-members/SAKSHI JAIN.jpeg"},
      { name: "Manasvi srivastava", role: "Tech Lead", linkedin: "https://www.linkedin.com/in/manasvi-sri", github: "https://github.com/grimreapermanasvi", image:"../../team-members/MANASVI.png"},
    ],
  },
  {
    id: "social",
    label: "Social Media Team",
    members: [
      { name: "Aastha Tharpal", role: "Team Lead", linkedin: "https://www.linkedin.com/in/aastha-tharpal-7a1971371", image:"../../team-members/AASTHA THARPAL.jpg" },
      { name: "Vaishnavi Mall", role: "Team Member", linkedin: "https://www.linkedin.com/in/vaishnavi-mall-66a612353", image:"../../team-members/VAISHNAVI MALL.jpg" },
    ],
  },
  {
    id: "content",
    label: "Content Team",
    members: [
      { name: "Ananya Misra", role: "Team Member", linkedin: "https://www.linkedin.com/in/ananya-misra29", image:"../../team-members/ANANYA MISRA.jpeg" },
    ],
  },
  {
    id: "pr",
    label: "PR Team",
    members: [
      { name: "Ojasvi", role: "Team Member", linkedin: "https://www.linkedin.com/in/ojasvi-mishra-4335462aa", image:"../../team-members/OJASVI.png" },
    ],
  },
  {
    id: "research",
    label: "Research and Innovation Team",
    members: [
      { name: "Sakshi Singh", role: "Team Member", linkedin: "https://www.linkedin.com/in/sakshi-singh-782ab6293", image:"../../team-members/SAKSHI SINGH.jpeg" },
      { name: "Shreya Rawat", role: "Team Member", linkedin: "https://www.linkedin.com/in/shreya-rawat-a273b1306", image:"../../team-members/SHREYA RAWAT.jpg" },
    ],
  },
  {
    id: "design",
    label: "Graphic design Team",
    members: [
      { name: "Saloni Dhakar", role: "Team Lead", linkedin: "https://www.linkedin.com/in/saloni-dhakar-2976b72a1", image:"../../team-members/SALONI DHAKAR.jpeg" },
      { name: "Nancy Sagar", role: "Team Lead", linkedin: "https://www.linkedin.com/in/nancysagar610", image:"../../team-members/NANCY SAGAR.jpeg" },
      { name: "Kratika", role: "Team Member", linkedin: "https://www.linkedin.com/in/kratika-singh-10a5b532a",  image:"../../team-members/KRATIKA SINGH.png" },
      { name: "Tapasya", role: "Team Member", linkedin: "https://www.linkedin.com/in/tapasya-sandhu", image:"../../team-members/TAPASYA SANDHU.png" },
      { name: "Isha Joshi", role: "Team Member", linkedin: "https://www.linkedin.com/in/isha-joshi-58bb8934b", image:"../../team-members/ISHA JOSHI.png" },
    ],
  },
  {
    id: "events",
    label: "Event Management",
    members: [
      { name: "Nidhi Tiwari", role: "Team Lead", linkedin: "https://www.linkedin.com/in/nidhi-tiwari-465717325", image:"../../team-members/NIDHI TIWARI.jpeg" },
      { name: "Arushi gupta", role: "Team Member", linkedin: "https://www.linkedin.com/in/arushi-ag23", image:"../../team-members/ARUSHI GUPTA.png" },
    ],
  },
  {
    id: "documentation",
    label: "Documentation",
    members: [
      { name: "Arushi Gupta", role: "Team Member", linkedin: "https://www.linkedin.com/in/arushi-ag23", image:"../../team-members/ARUSHI GUPTA.png" },
      { name: "Navya Singh", role: "Team Lead", linkedin: "https://www.linkedin.com/in/navya-singh-research", image:"../../team-members/NAVYA SINGH.jpg" },
    ],
  },
  {
    id: "sponser",
    label: "Sponsorship and Fundraising",
    members: [
      { name: "Shalini Shashwat", role: "Team Member", linkedin: "https://www.linkedin.com/in/shalini-shashwat-5448a5337", image:"../../team-members/SHALINI SHASHWAT.jpg" },
      { name: "Srishti Prajapati", role: "Team Member", linkedin: "http://www.linkedin.com/in/srishtiprajapati", image:"../../team-members/SRISHTI PRAJAPATI.jpeg" },
    ],
  },
  {
    id: "cache",
    label: "Cache Crew",
    members: [
      { name: "Akanksha Yadav", role: "Team Member", linkedin: "http://www.linkedin.com/in/akanksha-yadav-637098290", image:"../../team-members/AKANKSHA YADAV.jpeg" },
    ],
  },
];