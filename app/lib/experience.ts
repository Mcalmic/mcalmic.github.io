import type { CaseStudy, Skill } from './projects';

export interface Job {
  slug: string;
  org: string;
  role: string;
  dates: string;
  // Title of the writeup page
  title: string;
  // One line shown on the home page card
  blurb: string;
  // Looping clip on the home page card and the top of the writeup
  mediaUrl: string;
  mediaAlt: string;
  link: string;
  // Shown in Skills & Tools alongside the projects
  skills: Skill[];
  tools: string[];
  caseStudy: CaseStudy;
}

// Professional experience, newest first. Each one gets a writeup page at /Work/<slug>.
export const jobs: Job[] = [
  {
    slug: 'serenity-forge',
    org: 'Serenity Forge / RealXP Lab',
    role: 'Unity Gameplay Prototyping Extern',
    dates: 'June – August 2025',
    title: 'Horror biking game prototype',
    blurb: 'Camera controls and feel and menus/UI, including a bike customizer and a diegetic smartwatch menu for a first-person horror biking game.',
    mediaUrl: '/videos/bikegamegif.gif',
    mediaAlt: 'First-person view from a bike riding down a foggy forest trail',
    link: '/Work/serenity-forge',
    skills: ['Gameplay programming', 'Game & level design'],
    tools: ['Unity', 'C#', 'Git', 'Bitbucket'],
    caseStudy: {
      facts: [
        { label: 'Role', value: 'Unity Gameplay Prototyping Extern' },
        { label: 'Team', value: '10 developers' },
        { label: 'Timeline', value: 'June – August 2025' },
        { label: 'Tools', value: 'Unity, C#, Git, Bitbucket' },
      ],
      summary:
        'I worked on a summer externship with Serenity Forge and RealXP Lab, building a first-person horror biking game in Unity with a 10-person team. We shipped a playable build every week for 5 weeks. I was responsible for the camera and how riding feels as well as every menu in the game.',
      sections: [
        {
          heading: 'Camera and feel',
          paragraphs: [
            'I built the first-person camera control script and tuned the feel to match a real person riding the bike.',
            'My first version took the naive approach: the camera was childed to the bike, and the player could look around freely. This had two significant problems. First, it wasn\'t realistic at all. With the player\'s "head" moving exactly along with the bike, the movement was so jerky and bizarre that it broke immersion. Second, letting the player control the camera as freely as in an FPS gave them way too much control for a horror game.',
            'To fix the control problem, I made the player\'s cone of rotation much smaller and had the camera slowly follow the angle the player is looking at to create a sense of crampedness and claustrophobia.',
            'Making the movement realistic took a few attempts. First I had the camera slowly lerp toward the bike\'s position, but this was inconsistent and the camera detached from the bike when it went too fast or hit a ramp. Next I tried a spring joint between the bike and the camera, but it ended up looking silly and didn\'t have the realism I was looking for.',
            'My final approach was a set of bounds on the bike that the camera is allowed to be within. The camera lags behind the bike\'s movement by a short delay, and its position is then clamped within the box. This looks realistic whenever the player accelerates or brakes hard, while making sure the camera never moves out of realistic bounds.',
          ],
          table: {
            columns: ['Approach', 'What happened'],
            rows: [
              ['Camera childed to the bike, free look', 'Jerky and immersion-breaking, and too much control for horror'],
              ['Camera lerps toward the bike', 'Inconsistent, and detached at high speed or off ramps'],
              ['Spring joint between bike and camera', 'Looked silly, not realistic'],
              ['Delayed camera clamped inside bounds on the bike', 'Shipped'],
            ],
          },
          images: [
            { src: '/videos/bikegamegif.gif', alt: 'First-person view from a bike riding down a foggy forest trail', caption: 'Riding through the forest with the camera I built' },
          ],
        },
        {
          heading: 'Menus',
          paragraphs: [
            "I programmed all of the game's menus, which are all diegetic (or present inside the game world rather than being external interfaces). My teammate created the 3D models.",
            'Picking the Bike sign leads to a bike customization menu I made: a color wheel on a sign next to the bike, which the player can use to recolor the bike by clicking on the wheel.',
            "The menu is diegetic during gameplay as well. It's a smartwatch that pops up, so checking it never pulls the player out of the world.",
          ],
          images: [
            { src: '/videos/menuclip-web.mp4', alt: 'Main menu signpost leading to a bike customization scene with a color wheel', caption: 'Signpost main menu and the bike customization menu' },
            { src: '/videos/smartwatchclip-web.mp4', alt: 'A smartwatch menu showing Options, Restart and Quit during a ride', caption: 'The smartwatch in-game menu' },
          ],
        },
        {
          heading: 'Working on the team',
          bullets: [
            'Weekly sprints off a Kanban board, ending in a playable build each week',
            "Presented my work and reviewed teammates' code in weekly code reviews",
            'Feature branches, pull requests, file locking and merge-conflict resolution to keep a shared Unity project stable',
          ],
        },
      ],
    },
  },
];
