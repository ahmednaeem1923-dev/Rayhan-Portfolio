import profilePhoto from '../assets/profile.jpg'
import portraitNature from '../assets/photos/portrait-nature.jpg'
import campus from '../assets/photos/campus.jpg'
import campusBuilding from '../assets/photos/campus-building.jpg'
import solarCar from '../assets/photos/solar-car.jpg'
import solarCar2 from '../assets/photos/solar-car-2.jpg'
import arduinoRobot from '../assets/photos/arduino-robot.jpg'
import teamBuild from '../assets/photos/team-build.jpg'
import wiringRobot from '../assets/photos/wiring-robot.jpg'
import occupancyCounter from '../assets/photos/occupancy-counter.jpg'
import cat from '../assets/photos/cat.jpg'
import duskStreet from '../assets/photos/dusk-street.jpg'
import lanternNight from '../assets/photos/lantern-night.jpg'

/*
  ─────────────────────────────────────────────────────────────
  ALL PORTFOLIO CONTENT LIVES IN THIS FILE.
  Edit it to update the site — no other file needs to change.
  Empty strings / empty lists are hidden on the site automatically.
  ─────────────────────────────────────────────────────────────
*/

export const profile = {
  name: 'Rayhan Uddin Naeem',
  firstName: 'Rayhan',
  role: 'Computer Science & Engineering Student',
  university: 'Metropolitan University',
  location: 'Sylhet, Bangladesh',
  interests: ['Artificial Intelligence', 'Machine Learning', 'Robotics', 'Software Development'],
  photo: profilePhoto,

  // TODO: fill these in — each one appears on the site only once it is set.
  contact: {
    email: 'ahmednaeem1923@gmail.com', // e.g. 'rayhan@example.com'
    github: 'https://github.com/ahmednaeem1923-dev', // e.g. 'https://github.com/username'
    linkedin: 'https://www.linkedin.com/in/rayhan-uddin-naeem-280391206/', // e.g. 'https://www.linkedin.com/in/username'
    phone: '',
  },
  // Put your CV PDF in /public (e.g. public/cv.pdf) and set this to '/cv.pdf'
  cvUrl: '',
}

export const about = [
  "Hello! I'm Rayhan Uddin Nayeem, a Computer Science and Engineering student at Metropolitan University, Sylhet, Bangladesh.",
  "I'm a technology enthusiast with a strong curiosity about how things work and how technology can solve real-world problems. My main interests are Artificial Intelligence, Machine Learning, Robotics and Software Development.",
  'I enjoy exploring new technologies, experimenting with ideas and turning concepts into practical projects. Through my studies and personal projects I have been building skills in programming, web development, machine learning and hardware-based systems.',
  'Beyond programming, I am interested in mathematics, physics, scientific exploration and the principles behind intelligent systems. I like collaborating with others, sharing knowledge and taking part in technology-focused activities.',
  'My goal is to become a skilled engineer and researcher who combines creativity, scientific thinking and technical knowledge to build meaningful solutions.',
]

export const education = [
  {
    degree: 'B.Sc. in Computer Science and Engineering',
    school: 'Metropolitan University',
    place: 'Sylhet, Bangladesh',
    status: 'Currently studying',
    focus: ['Artificial Intelligence', 'Machine Learning', 'Robotics', 'Software Development'],
  },
]

export const skillGroups = [
  {
    title: 'Web Development',
    icon: '◧',
    items: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Frontend development', 'Backend integration', 'Database management'],
  },
  {
    title: 'Robotics & Hardware',
    icon: '⚙',
    items: ['Arduino programming', 'IR sensors', 'Ultrasonic sensors', 'Motor drivers', 'Autonomous robot logic'],
  },
  {
    title: 'AI & Machine Learning',
    icon: '◈',
    items: ['Machine learning (learning & building)', 'AI-powered product recommendations (exploring)'],
  },
  {
    title: 'Teaching & Soft Skills',
    icon: '✎',
    items: ['Communication', 'Explaining complex ideas', 'Time management', 'Leadership & organisation'],
  },
]

export const projects = [
  {
    title: 'SINWAR',
    type: 'Personal project · Web development',
    status: 'In progress',
    description:
      "A modern men's fashion e-commerce platform. The work covers frontend development, backend integration, database management, and exploring AI-powered product recommendation features.",
    tech: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB'],
    github: '', // add the repo link when it's public
    image: '',
  },
  {
    title: 'Line-Following Robot with Obstacle Avoidance',
    type: 'Academic project · Robotics',
    status: 'Academic project',
    description:
      'An Arduino-based autonomous robot that combines line-following and obstacle avoidance, using IR sensors to track the line, an ultrasonic sensor to detect obstacles, and motor drivers to control movement.',
    tech: ['Arduino', 'IR sensors', 'Ultrasonic sensor', 'Motor drivers'],
    github: '',
    image: arduinoRobot,
    imageCaption: 'The robot on the bench: Arduino board, motor driver, battery pack and ultrasonic sensor.',
  },
]

export const experience = [
  {
    role: 'General Secretary',
    org: 'MU Robotics Club — Metropolitan University',
    period: '2026 – 2027',
    text: 'Contributing to student-led technical activities, robotics initiatives and organisational planning, and promoting hands-on learning, collaborative projects and a more active technical environment for students.',
  },
  {
    role: 'Web Development',
    org: 'SINWAR — personal project',
    period: 'Ongoing',
    text: "Building a men's fashion e-commerce platform with React, Vite, Node.js, Express and MongoDB.",
  },
  {
    role: 'Tutor — IGCSE Mathematics A, B & Pure Maths',
    org: 'Teaching & academic support',
    period: 'Alongside studies',
    text: 'Helping students understand IGCSE mathematics, which has strengthened my communication, explanation and time-management skills.',
  },
]

// Only real milestones go here. Add competitions, awards or certificates as they happen.
export const achievements = [
  {
    title: 'General Secretary, MU Robotics Club',
    detail: 'Serving the Metropolitan University Robotics Club for the 2026–2027 term.',
  },
]

export const hobbies = [
  { icon: '🏍', title: 'Motorcycle riding', text: 'Hill rides and long rides to unfamiliar places.' },
  { icon: '⛺', title: 'Camping & adventure', text: 'Outdoor trips, camping and exploring new destinations.' },
  { icon: '🌿', title: 'Nature & cultures', text: 'Being out in nature and learning about local cultures and lifestyles.' },
  { icon: '🍳', title: 'Cooking', text: 'I cook my own meals regularly — a life skill and a creative outlet.' },
]

export const adventureQuote =
  'I believe exploring the world, experiencing new things and stepping outside familiar surroundings are important parts of personal growth.'

/*
  PHOTOS — each one appears in the section named by `section`.
  To add more: put the image in src/assets/photos/, import it at the top,
  and add an entry here. `tags` show as small labels on the photo.
  Sections: about, education, skills, projects, experience, achievements, adventures, contact
*/
export const photos = [
  {
    src: portraitNature,
    section: 'about',
    title: 'Out among the trees',
    caption: 'Happiest outdoors, surrounded by green.',
    tags: ['Portrait', 'Nature'],
  },
  {
    src: campus,
    section: 'education',
    title: 'On campus',
    caption: 'A day on campus during my university journey.',
    tags: ['University', 'Campus life'],
  },
  {
    src: campusBuilding,
    section: 'education',
    title: 'Campus view',
    caption: 'Red-brick academic blocks framed by trees.',
    tags: ['University', 'Photography'],
  },
  {
    src: solarCar,
    section: 'projects',
    title: 'Solar-powered model car',
    caption: 'A small car driven by a solar panel and a geared DC motor, built on a popsicle-stick chassis.',
    tags: ['Prototype', 'Solar', 'Hardware'],
  },
  {
    src: solarCar2,
    section: 'projects',
    title: 'Solar car — larger build',
    caption: 'Another solar-powered build with bigger wheels and a geared DC motor drive.',
    tags: ['Prototype', 'Solar', 'Hardware'],
  },
  {
    src: occupancyCounter,
    section: 'projects',
    title: 'Room occupancy counter model',
    caption: 'A model room with an LCD above the door that displays how many people are inside.',
    tags: ['Prototype', 'Sensors', 'LCD'],
  },
  {
    src: teamBuild,
    section: 'experience',
    title: 'Building as a team',
    caption: 'Soldering and wiring together during a hands-on build session.',
    tags: ['Robotics', 'Teamwork'],
  },
  {
    src: wiringRobot,
    section: 'experience',
    title: 'Hands on the hardware',
    caption: 'Wiring the sensors and motors of a small robot.',
    tags: ['Robotics', 'Soldering'],
  },
  {
    src: lanternNight,
    section: 'adventures',
    title: 'Lantern light',
    caption: 'A lantern glowing in the dark — the quiet side of camping nights.',
    tags: ['Camping', 'Night'],
  },
  {
    src: duskStreet,
    section: 'adventures',
    title: 'Streets at dusk',
    caption: 'An orange sky settling over a quiet street.',
    tags: ['Photography', 'City'],
  },
  {
    src: cat,
    section: 'adventures',
    title: 'A friendly visitor',
    caption: 'A curious cat taking a break in the shade.',
    tags: ['Photography', 'Animals'],
  },
]

export const photosFor = (section) => photos.filter((p) => p.section === section)
