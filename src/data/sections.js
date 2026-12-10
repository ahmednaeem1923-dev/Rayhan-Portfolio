// The eight stops on the ride, in road order.
export const SECTIONS = [
  { id: 'about', title: 'About Me', hint: 'Signboard', color: '#e8a33d' },
  { id: 'education', title: 'Education', hint: 'University', color: '#d9c7a1' },
  { id: 'skills', title: 'Skills', hint: 'Tech display', color: '#5ad1c4' },
  { id: 'projects', title: 'Projects', hint: 'Workshop', color: '#7fb0ff' },
  { id: 'experience', title: 'Experience', hint: 'Timeline board', color: '#c9a7ff' },
  { id: 'achievements', title: 'Milestones', hint: 'Trophy', color: '#f4c84a' },
  { id: 'adventures', title: 'Adventures & Hobbies', hint: 'Campsite', color: '#ff8a4c' },
  { id: 'contact', title: 'Contact', hint: 'Destination', color: '#8fe388' },
]

export const sectionById = Object.fromEntries(SECTIONS.map((s) => [s.id, s]))
